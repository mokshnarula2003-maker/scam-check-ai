/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  ShieldAlert, 
  ShieldCheck, 
  Search, 
  AlertTriangle, 
  Info, 
  ExternalLink, 
  Instagram, 
  Globe, 
  CreditCard, 
  Users, 
  Calendar,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Initialize Gemini API
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface AnalysisResult {
  riskScore: number;
  verdict: string;
  reasons: string[];
  accountAnalysis: {
    age?: string;
    followers?: string;
    engagement?: string;
    authenticity?: string;
  };
  websiteCredibility: {
    domainAge?: string;
    sslStatus?: string;
    trustScore?: string;
  };
  reviewSummary: string;
  paymentRisk: string;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const model = "gemini-3-flash-preview";
      const response = await genAI.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [{ text: `Analyze the authenticity of this online shop/link: ${url}. 
            Search for its Instagram profile (if applicable), website domain age, customer reviews on Reddit/Google/ScamAdviser, and payment methods.
            Provide a detailed risk assessment.` }]
          }
        ],
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskScore: { type: Type.NUMBER, description: "Risk score from 0 to 100" },
              verdict: { type: Type.STRING, description: "Final verdict (e.g., SAFE, SUSPICIOUS, HIGH RISK)" },
              reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
              accountAnalysis: {
                type: Type.OBJECT,
                properties: {
                  age: { type: Type.STRING },
                  followers: { type: Type.STRING },
                  engagement: { type: Type.STRING },
                  authenticity: { type: Type.STRING }
                }
              },
              websiteCredibility: {
                type: Type.OBJECT,
                properties: {
                  domainAge: { type: Type.STRING },
                  sslStatus: { type: Type.STRING },
                  trustScore: { type: Type.STRING }
                }
              },
              reviewSummary: { type: Type.STRING },
              paymentRisk: { type: Type.STRING }
            },
            required: ["riskScore", "verdict", "reasons", "reviewSummary", "paymentRisk"]
          }
        }
      });

      const data = JSON.parse(response.text);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze the shop. Please try again with a valid URL.");
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (score: number) => {
    if (score < 30) return 'text-emerald-500 bg-emerald-50 border-emerald-200';
    if (score < 70) return 'text-amber-500 bg-amber-50 border-amber-200';
    return 'text-rose-500 bg-rose-50 border-rose-200';
  };

  const getRiskProgressColor = (score: number) => {
    if (score < 30) return 'bg-emerald-500';
    if (score < 70) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-rose-100">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center">
              <ShieldAlert className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">ScamCheck<span className="text-rose-600">AI</span></h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-gray-500">
            <a href="#" className="hover:text-rose-600 transition-colors">How it works</a>
            <a href="#" className="hover:text-rose-600 transition-colors">Safety Tips</a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-extrabold mb-4 tracking-tight"
          >
            Verify Before You <span className="text-rose-600">Pay.</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 text-lg max-w-2xl mx-auto"
          >
            Instantly detect fake Instagram stores, scam websites, and suspicious marketplace sellers using advanced AI analysis.
          </motion.p>
        </div>

        {/* Search Bar */}
        <div className="max-w-3xl mx-auto mb-16">
          <form onSubmit={analyzeShop} className="relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="text-gray-400 w-5 h-5 group-focus-within:text-rose-600 transition-colors" />
            </div>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Instagram link, website URL, or product link..."
              className="w-full pl-12 pr-32 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:border-rose-600 focus:ring-4 focus:ring-rose-50 outline-none transition-all text-lg shadow-sm"
            />
            <button
              type="submit"
              disabled={loading || !url}
              className="absolute right-2 top-2 bottom-2 px-6 bg-rose-600 text-white font-bold rounded-xl hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Analyze'}
            </button>
          </form>
          <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs font-medium text-gray-400 uppercase tracking-widest">
            <span className="flex items-center gap-1"><Instagram className="w-3 h-3" /> Instagram</span>
            <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> Websites</span>
            <span className="flex items-center gap-1"><CreditCard className="w-3 h-3" /> Marketplace</span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="relative">
                <div className="w-16 h-16 border-4 border-rose-100 rounded-full"></div>
                <div className="w-16 h-16 border-4 border-rose-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
              </div>
              <p className="mt-6 text-gray-500 font-medium animate-pulse">AI is analyzing account age, reviews, and domain credibility...</p>
            </motion.div>
          )}

          {error && (
            <motion.div 
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto p-6 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-4"
            >
              <AlertTriangle className="text-rose-600 w-6 h-6 shrink-0" />
              <div>
                <h3 className="font-bold text-rose-900">Analysis Error</h3>
                <p className="text-rose-700 mt-1">{error}</p>
              </div>
            </motion.div>
          )}

          {result && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Main Score Card */}
              <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="relative w-48 h-48 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="96"
                        cy="96"
                        r="88"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        className="text-gray-100"
                      />
                      <circle
                        cx="96"
                        cy="96"
                        r="88"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={552.92}
                        strokeDashoffset={552.92 - (552.92 * result.riskScore) / 100}
                        className={`${getRiskProgressColor(result.riskScore)} transition-all duration-1000 ease-out`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-4xl font-black">{result.riskScore}%</span>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Risk Score</span>
                    </div>
                  </div>

                  <div className="flex-1 text-center md:text-left">
                    <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border font-bold text-sm mb-4 ${getRiskColor(result.riskScore)}`}>
                      {result.riskScore > 70 ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                      {result.verdict}
                    </div>
                    <h3 className="text-3xl font-black mb-4">Analysis Verdict</h3>
                    <p className="text-gray-500 text-lg leading-relaxed">
                      Our AI has flagged this shop as <span className="font-bold text-gray-900">{result.verdict.toLowerCase()}</span>. 
                      {result.riskScore > 70 ? " We strongly advise against making any payments." : " Proceed with caution and verify details manually."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Reasons */}
                <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                  <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <AlertTriangle className="text-rose-600 w-5 h-5" />
                    Key Risk Factors
                  </h4>
                  <ul className="space-y-3">
                    {result.reasons.map((reason, i) => (
                      <li key={i} className="flex items-start gap-3 text-gray-600 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-1.5 shrink-0" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Account & Website */}
                <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                  <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Info className="text-blue-600 w-5 h-5" />
                    Technical Details
                  </h4>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Domain Age</span>
                        <span className="text-sm font-bold">{result.websiteCredibility.domainAge || 'Unknown'}</span>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Account Age</span>
                        <span className="text-sm font-bold">{result.accountAnalysis.age || 'Unknown'}</span>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Followers</span>
                        <span className="text-sm font-bold">{result.accountAnalysis.followers || 'N/A'}</span>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Trust Score</span>
                        <span className="text-sm font-bold">{result.websiteCredibility.trustScore || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reviews */}
                <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                  <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Users className="text-indigo-600 w-5 h-5" />
                    Customer Reviews
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed italic">
                    "{result.reviewSummary}"
                  </p>
                </div>

                {/* Payment */}
                <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                  <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <CreditCard className="text-emerald-600 w-5 h-5" />
                    Payment Risk
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {result.paymentRisk}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <div className="text-center pt-4">
                <button 
                  onClick={() => { setUrl(''); setResult(null); }}
                  className="text-gray-400 hover:text-rose-600 font-bold text-sm transition-colors"
                >
                  Analyze another shop
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Info Grid */}
        {!result && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
            <div className="p-6">
              <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center mb-4">
                <Calendar className="text-rose-600 w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg mb-2">Account Age</h4>
              <p className="text-gray-500 text-sm">Scam shops are often created recently. We check the exact creation date of domains and social profiles.</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
                <Users className="text-blue-600 w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg mb-2">Social Proof</h4>
              <p className="text-gray-500 text-sm">Follower count doesn't mean trust. We analyze engagement ratios to detect fake bot followers.</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4">
                <CreditCard className="text-emerald-600 w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg mb-2">Payment Methods</h4>
              <p className="text-gray-500 text-sm">Direct UPI or bank transfers without COD options are high-risk indicators for online shopping.</p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 bg-white mt-20">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-900 rounded flex items-center justify-center">
              <ShieldAlert className="text-white w-4 h-4" />
            </div>
            <span className="font-bold text-gray-900">ScamCheck AI</span>
          </div>
          <p className="text-gray-400 text-xs">© 2026 ScamCheck AI. Powered by Gemini 3 Flash. Stay safe online.</p>
          <div className="flex gap-6">
            <a href="#" className="text-gray-400 hover:text-rose-600 transition-colors"><Instagram className="w-5 h-5" /></a>
            <a href="#" className="text-gray-400 hover:text-rose-600 transition-colors"><Globe className="w-5 h-5" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
