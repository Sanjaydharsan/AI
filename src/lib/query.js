import { ChatAnthropic } from "@langchain/anthropic";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import axios from "axios";

const claude = new ChatAnthropic({
  modelName: "claude-3-haiku-20240307",
  temperature: 0.7,
  maxTokens: 1000,
  anthropicApiKey: process.env.CLAUDE_API_KEY,
});

export async function handleCricketQuery(userQuery) {
  const cricketData = await fetchCricketAPI(userQuery);

  const systemPrompt = `You are a knowledgeable cricket assistant. Use the latest cricket data to answer user questions in a friendly and informative tone.`;

  const humanPrompt = `User asked: ${userQuery}\n\nRecent match data:\n${JSON.stringify(
    cricketData,
    null,
    2
  )}\n\nGive a useful answer.`;

  const response = await claude.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(humanPrompt),
  ]);

  return {
    answer: response.content,
    rawData: cricketData,
  };
}

async function fetchCricketAPI() {
  const options = {
    method: "GET",
    url: "https://cricbuzz-cricket.p.rapidapi.com/matches/v1/recent",
    headers: {
      "x-rapidapi-key": process.env.RAPIDAPI_KEY,
      "x-rapidapi-host": "cricbuzz-cricket.p.rapidapi.com",
    },
  };

  try {
    const res = await axios.request(options);
    const match = res.data?.matches?.[0];

    return {
      match: match?.matchInfo?.matchDesc,
      result: match?.matchInfo?.status,
      teams: `${match?.matchInfo?.team1?.teamName} vs ${match?.matchInfo?.team2?.teamName}`,
      date: match?.matchInfo?.startDate,
    };
  } catch (error) {
    console.error("RapidAPI fetch error:", error);
    return { error: "Unable to fetch match data" };
  }
}
