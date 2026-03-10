const express = require('express');
const multer = require('multer');
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// ---------------------------------------------------------------------------
// Your company's rates — edit these to match your actual pricing
// ---------------------------------------------------------------------------
const OUR_RATES = {
  // Qualified / card-present rate
  qualifiedRate: 0.0150,       // 1.50%
  qualifiedPerTransaction: 0.10,

  // Non-qualified / card-not-present rate
  nonQualifiedRate: 0.0175,    // 1.75%
  nonQualifiedPerTransaction: 0.15,

  // Monthly account fee
  monthlyFee: 10.00,

  // PCI compliance fee
  pciFee: 9.95,

  // No statement fee, batch fees, or hidden fees
  statementFee: 0,
  batchFee: 0,
};
// ---------------------------------------------------------------------------

const upload = multer({
  dest: '/tmp/merchant-uploads/',
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only images and PDFs are supported'));
    }
  },
});

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const EXTRACTION_PROMPT = `You are an expert at reading merchant processing statements from payment processors (e.g., First Data, Heartland, Square, Stripe, Clover, Worldpay, TSYS, Chase Paymentech, etc.).

Carefully analyze this merchant statement and extract the following data. Return ONLY a valid JSON object — no markdown, no prose.

{
  "processor": "Name of the payment processor",
  "statementMonth": "Month/year of the statement (e.g. January 2025)",
  "totalVolume": <total dollar amount processed, as a number>,
  "totalTransactions": <total number of transactions, as a number>,
  "totalFeesPaid": <total fees paid this month, as a number>,
  "effectiveRate": <totalFeesPaid / totalVolume as a decimal, e.g. 0.0312 for 3.12%>,
  "feeBreakdown": {
    "discountRate": <interchange/discount rate fees, number or null>,
    "transactionFees": <per-transaction fees total, number or null>,
    "monthlyFee": <monthly/account fee, number or null>,
    "statementFee": <statement fee, number or null>,
    "pciFee": <PCI compliance fee, number or null>,
    "batchFee": <batch settlement fee, number or null>,
    "chargebackFees": <chargeback fees, number or null>,
    "otherFees": <any other fees not listed above, number or null>
  },
  "cardBreakdown": {
    "visaMastercard": <% of volume on Visa/MC, decimal or null>,
    "amex": <% of volume on Amex, decimal or null>,
    "debit": <% of volume on debit, decimal or null>
  },
  "averageTicket": <average transaction size in dollars, number or null>,
  "confidence": "high" | "medium" | "low",
  "notes": "Any important observations about the statement or unusual fees"
}

If a value cannot be determined from the statement, use null. Do not guess — use null for missing data.`;

function calculateSavings(extracted) {
  const {
    totalVolume,
    totalTransactions,
    totalFeesPaid,
    feeBreakdown,
  } = extracted;

  if (!totalVolume || !totalFeesPaid) return null;

  // Estimate our fees for the same volume/transaction count
  const txns = totalTransactions || Math.round(totalVolume / 75); // fallback avg ticket $75
  const estimatedDiscountFees = totalVolume * OUR_RATES.qualifiedRate;
  const estimatedTxnFees = txns * OUR_RATES.qualifiedPerTransaction;
  const estimatedMonthly = OUR_RATES.monthlyFee + OUR_RATES.pciFee;
  const ourTotalFees = estimatedDiscountFees + estimatedTxnFees + estimatedMonthly;

  const monthlySavings = totalFeesPaid - ourTotalFees;
  const annualSavings = monthlySavings * 12;
  const ourEffectiveRate = ourTotalFees / totalVolume;

  return {
    currentFees: totalFeesPaid,
    ourFees: parseFloat(ourTotalFees.toFixed(2)),
    ourEffectiveRate: parseFloat(ourEffectiveRate.toFixed(4)),
    monthlySavings: parseFloat(monthlySavings.toFixed(2)),
    annualSavings: parseFloat(annualSavings.toFixed(2)),
    savingsPercent: parseFloat(((monthlySavings / totalFeesPaid) * 100).toFixed(1)),
    ourRateDetails: {
      discountRate: `${(OUR_RATES.qualifiedRate * 100).toFixed(2)}%`,
      perTransaction: `$${OUR_RATES.qualifiedPerTransaction.toFixed(2)}`,
      monthlyFee: `$${OUR_RATES.monthlyFee.toFixed(2)}`,
      pciFee: `$${OUR_RATES.pciFee.toFixed(2)}`,
      statementFee: 'None',
      batchFee: 'None',
    },
  };
}

router.post('/', upload.single('statement'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const filePath = req.file.path;

  try {
    const fileBuffer = fs.readFileSync(filePath);
    const base64Data = fileBuffer.toString('base64');
    const mimeType = req.file.mimetype;

    // For PDFs, Claude needs the document source type
    let contentBlock;
    if (mimeType === 'application/pdf') {
      contentBlock = {
        type: 'document',
        source: {
          type: 'base64',
          media_type: 'application/pdf',
          data: base64Data,
        },
      };
    } else {
      contentBlock = {
        type: 'image',
        source: {
          type: 'base64',
          media_type: mimeType,
          data: base64Data,
        },
      };
    }

    const message = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            contentBlock,
            { type: 'text', text: EXTRACTION_PROMPT },
          ],
        },
      ],
    });

    let extracted;
    try {
      const rawText = message.content[0].text.trim();
      // Strip markdown code fences if present
      const jsonText = rawText.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '');
      extracted = JSON.parse(jsonText);
    } catch {
      return res.status(422).json({
        error: 'Could not parse statement data. Please ensure the file is a clear merchant processing statement.',
        raw: message.content[0].text,
      });
    }

    const savings = calculateSavings(extracted);

    res.json({ extracted, savings, ourRates: OUR_RATES });
  } catch (err) {
    console.error('Analysis error:', err);
    res.status(500).json({ error: err.message || 'Failed to analyze statement' });
  } finally {
    fs.unlink(filePath, () => {});
  }
});

module.exports = router;
