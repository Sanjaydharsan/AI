
// cricketBot.js

import { ChatAnthropic } from "@langchain/anthropic";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import axios from "axios";

// ========== Claude Setup ==========
const claude = new ChatAnthropic({
  modelName: "claude-3-haiku-20240307",
  temperature: 0.7,
  maxTokens: 1500,
  anthropicApiKey: process.env.CLAUDE_API_KEY,
});

// ========== Memory for follow-ups ==========
let contextMemory = {}; // { sessionId: { lastCategory, lastData } }

// ========== Main Handler ==========
export async function handleCricketQuery(userQuery, sessionId = "default") {
  if (!contextMemory[sessionId]) contextMemory[sessionId] = {};

  // Step 1: Classify the query
  const category = await classifyQuery(userQuery);

  // Step 2: Fetch relevant cricket data
  const cricketData = await fetchCricketData(category, userQuery);

  // Step 3: Save to memory for follow-ups
  contextMemory[sessionId] = {
    lastCategory: category,
    lastData: cricketData,
  };

  // Step 4: Get AI response
  const systemPrompt = `You are a knowledgeable cricket assistant. 
You answer in a friendly, accurate, and concise way. 
You have access to live scores, recent matches, upcoming matches, player stats, team rankings, series info, venues, news, and cricket records.
If the question is a follow-up, use past context.`;

  const humanPrompt = `User asked: ${userQuery}
Category: ${category}
Data: ${JSON.stringify(cricketData, null, 2)}
Past Context: ${JSON.stringify(contextMemory[sessionId])}
Give the best possible answer.`;

  const response = await claude.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(humanPrompt),
  ]);

  return {
    answer: response.content,
    rawData: cricketData,
  };
}

// ========== Query Classification ==========
async function classifyQuery(query) {
  const prompt = `Classify the following cricket question into exactly one category:
live_score, recent_match, upcoming_match, player_stats, team_rankings, series_info, venue_info, match_summary, news, records.
Question: "${query}"
Answer with just the category name.`;

  const res = await claude.invoke([new HumanMessage(prompt)]);
  return res.content?.trim().toLowerCase() || "other";
}

// ========== Data Fetcher ==========
async function fetchCricketData(category, userQuery) {
  const headers = {
    "x-rapidapi-key": process.env.RAPIDAPI_KEY,
    "x-rapidapi-host": "cricbuzz-cricket.p.rapidapi.com",
  };

  try {
    switch (category) {
      case "live_score":
        return (await axios.get("https://cricbuzz-cricket.p.rapidapi.com/matches/v1/live", { headers })).data;
      case "recent_match":
        return (await axios.get("https://cricbuzz-cricket.p.rapidapi.com/matches/v1/recent", { headers })).data;
      case "upcoming_match":
        return (await axios.get("https://cricbuzz-cricket.p.rapidapi.com/matches/v1/upcoming", { headers })).data;
      case "player_stats": {
        const playerId = await extractPlayerId(userQuery, headers);
        if (!playerId) return { error: "Player not found" };
        return (await axios.get(`https://cricbuzz-cricket.p.rapidapi.com/stats/v1/player/${playerId}`, { headers })).data;
      }
      case "team_rankings":
        return (await axios.get("https://cricbuzz-cricket.p.rapidapi.com/stats/v1/rankings", { headers })).data;
      case "series_info": {
        const seriesId = await extractSeriesId(userQuery, headers);
        if (!seriesId) return { error: "Series not found" };
        return (await axios.get(`https://cricbuzz-cricket.p.rapidapi.com/series/v1/${seriesId}`, { headers })).data;
      }
      case "news":
        return (await axios.get("https://cricbuzz-cricket.p.rapidapi.com/news/v1/index", { headers })).data;
      case "records":
        return (await axios.get("https://cricbuzz-cricket.p.rapidapi.com/stats/v1/records", { headers })).data;
      default:
        return { note: "No matching category for query" };
    }
  } catch (error) {
    console.error("API fetch error:", error?.response?.data || error.message);
    return { error: "Unable to fetch cricket data" };
  }
}

// ========== Player ID Search ==========
async function extractPlayerId(query, headers) {
  const nameMatch = query.match(/([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)/);
  if (!nameMatch) return null;
  const playerName = nameMatch[0];
  const searchRes = await axios.get(
    `https://cricbuzz-cricket.p.rapidapi.com/stats/v1/player/search?plrN=${encodeURIComponent(playerName)}`,
    { headers }
  );
  return searchRes.data?.player?.[0]?.id || null;
}

// ========== Series ID Search ==========
async function extractSeriesId(query, headers) {
  const cleanedQuery = query.replace(/series|tournament|cup/gi, "").trim();
  const searchRes = await axios.get(
    `https://cricbuzz-cricket.p.rapidapi.com/series/v1/search?seriesName=${encodeURIComponent(cleanedQuery)}`,
    { headers }
  );
  return searchRes.data?.series?.[0]?.id || null;
}
