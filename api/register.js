const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzh1LBvmhgz2BMPcb1gSiDm_h2xS42_n_CIugLHaQtBkFOKYPkdl-j14kZD6jhzv2Olwg/exec';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return res.status(502).json({
        success: false,
        message: `Upstream error: ${response.status}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Registration successful',
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: `Failed to reach registration service: ${err.message}`,
    });
  }
}
