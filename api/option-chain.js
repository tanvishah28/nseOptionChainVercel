const chromium = require("chrome-aws-lambda");

module.exports = async (req, res) => {
  const symbol = req.query.symbol || "NATIONALUM";
  let browser = null;

  try {
    browser = await chromium.puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath,
      headless: chromium.headless,
    });

    const page = await browser.newPage();

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
    );

    await page.goto(`https://www.nseindia.com/option-chain?symbol=${symbol}`, {
      waitUntil: "networkidle2",
    });

    const data = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll(".opttbldata tr"));
      return rows.map(row => row.innerText);
    });

    res.status(200).json({ symbol, data });
  } catch (err) {
    console.error("❌ Scraping error:", err);
    res.status(500).json({ error: err.toString() });
  } finally {
    if (browser) await browser.close();
  }
};
