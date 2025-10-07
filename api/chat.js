// এই সার্ভার-সাইড কোডটি Vercel-এ চলবে

export default async function handler(req, res) {
  // শুধুমাত্র POST মেথড গ্রহণ করা হবে
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // ব্যবহারকারীর পাঠানো মেসেজ গ্রহণ
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Vercel Environment Variable থেকে গোপন API Key নেওয়া হচ্ছে
  const API_KEY = process.env.GEMINI_API_KEY;
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`;

  try {
    // Google Gemini API-কে কল করা হচ্ছে
    const apiResponse = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }],
      }),
    });

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      console.error('API Error:', errorText);
      throw new Error('Failed to get response from AI');
    }

    const data = await apiResponse.json();
    
    // API থেকে পাওয়া উত্তরটি বের করে আনা
    const aiMessage = data.candidates[0].content.parts[0].text;
    
    // ফ্রন্টএন্ডে উত্তরটি পাঠিয়ে দেওয়া হচ্ছে
    res.status(200).json({ reply: aiMessage });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong on the server' });
  }
}