'use server'
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function chatWithVault(messages: any[], transactions: any[]) {
  const context = transactions.map(t => ({
    date: t.date,
    desc: t.description,
    amount: t.amount,
    cat: t.category
  }));

  try {
    const response = await groq.chat.completions.create({
      messages: [
        { 
          role: "system", 
          content: `You are VaultAI, a helpful financial assistant. You have access to the user's transaction data: ${JSON.stringify(context)}. Answer questions accurately based ONLY on this data. If asked about spending, calculate totals. Be friendly and concise.` 
        },
        ...messages // This includes the history of the chat
      ],
      model: "llama-3.3-70b-versatile",
    });

    return response.choices[0]?.message?.content;
  } catch (error) {
    return "I'm having trouble accessing the vault right now.";
  }
}