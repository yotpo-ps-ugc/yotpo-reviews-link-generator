// api/auth.js

export default async function handler(req, res) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Handle both POST body and GET query params for flexibility
  let code = '';
  let customClientId = '';
  
  if (req.method === 'POST') {
    const body = req.body || {};
    code = body.code;
    customClientId = body.client_id;
  } else {
    code = req.query.code;
    customClientId = req.query.client_id;
  }

  const clientId = process.env.GITHUB_CLIENT_ID || process.env.VITE_GITHUB_CLIENT_ID || customClientId;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!code) {
    return res.status(400).json({ error: 'Missing temporary OAuth code.' });
  }

  if (!clientId || !clientSecret) {
    return res.status(500).json({ 
      error: 'GitHub OAuth credentials not configured on the server. ' + 
             'Please configure GITHUB_CLIENT_ID/VITE_GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET environment variables on Vercel.' 
    });
  }

  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    const data = await tokenResponse.json();

    if (data.error) {
      return res.status(400).json({ 
        error: data.error, 
        error_description: data.error_description 
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to exchange OAuth code: ' + error.message });
  }
}
