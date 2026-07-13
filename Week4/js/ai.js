async function askAI(prompt) {
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    const text = await response.text();
    if (!text) {
      throw new Error("Empty response from server.");
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse JSON:", text);
      throw new Error("Invalid response from server: " + text.substring(0, 100));
    }

    if (!response.ok) {
      throw new Error(data.error || "The AI request failed.");
    }

    return data.reply;
  } catch (err) {
    console.error("askAI error:", err);
    return `⚠️ ${err.message || "Could not reach the AI. Is the server running?"}`;
  }
}
