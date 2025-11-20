'use client'

import { useState } from 'react'
import { generateContent } from '@/lib/ai/gemini'
import { Loader2, Sparkles, FileText, Copy, Check } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

export default function SmartNotesPage() {
    const [rawNotes, setRawNotes] = useState('')
    const [organizedNotes, setOrganizedNotes] = useState('')
    const [loading, setLoading] = useState(false)
    const [copied, setCopied] = useState(false)

    const handleOrganize = async () => {
        if (!rawNotes.trim()) return

        setLoading(true)
        try {
            const prompt = `You are an expert student assistant. Please organize the following raw class notes into a structured, easy-to-read summary with headings, bullet points, and key takeaways. Format the output in Markdown.\n\nRaw Notes:\n${rawNotes}`
            const result = await generateContent(prompt)
            setOrganizedNotes(result)
        } catch (error) {
            console.error('Error organizing notes:', error)
            alert('Failed to organize notes. Please check your API key.')
        } finally {
            setLoading(false)
        }
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(organizedNotes)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                    <Sparkles className="h-8 w-8 text-purple-400" />
                    Smart Notes
                </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
                {/* Input Section */}
                <div className="flex flex-col gap-4 h-full">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex-1 flex flex-col">
                        <label className="text-gray-400 font-medium mb-2 flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Raw Notes
                        </label>
                        <textarea
                            value={rawNotes}
                            onChange={(e) => setRawNotes(e.target.value)}
                            placeholder="Paste your messy class notes here..."
                            className="flex-1 w-full bg-black/20 border border-white/10 rounded-lg p-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
                        />
                    </div>
                    <button
                        onClick={handleOrganize}
                        disabled={loading || !rawNotes.trim()}
                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-purple-500/25 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-6 w-6 animate-spin" />
                                Organizing...
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-6 w-6" />
                                Organize with AI
                            </>
                        )}
                    </button>
                </div>

                {/* Output Section */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex flex-col h-full overflow-hidden">
                    <div className="flex justify-between items-center mb-4">
                        <label className="text-gray-400 font-medium flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-purple-400" />
                            AI Summary
                        </label>
                        {organizedNotes && (
                            <button
                                onClick={handleCopy}
                                className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-sm"
                            >
                                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                                {copied ? 'Copied!' : 'Copy Markdown'}
                            </button>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/20 rounded-lg p-6 border border-white/5">
                        {organizedNotes ? (
                            <div className="prose prose-invert max-w-none">
                                <ReactMarkdown>{organizedNotes}</ReactMarkdown>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-4">
                                <Sparkles className="h-12 w-12 opacity-20" />
                                <p>AI-organized notes will appear here</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
