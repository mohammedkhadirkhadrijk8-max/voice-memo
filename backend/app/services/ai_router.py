import os
import json
from typing import List, Dict, Any, Optional
from app.core.config import settings

class AIRouter:
    def __init__(self):
        self.default_provider = settings.DEFAULT_AI_PROVIDER.lower()
        
        # Initialize OpenAI Client lazily
        self._openai_client = None
        self._anthropic_client = None
        self._gemini_client = None

    def _get_openai_client(self):
        if not self._openai_client:
            if settings.OPENAI_API_KEY:
                import openai
                self._openai_client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        return self._openai_client

    def _get_anthropic_client(self):
        if not self._anthropic_client:
            if settings.ANTHROPIC_API_KEY:
                import anthropic
                self._anthropic_client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        return self._anthropic_client

    def _get_gemini_client(self):
        if not self._gemini_client:
            if settings.GEMINI_API_KEY:
                try:
                    from google import genai
                    self._gemini_client = genai.Client(api_key=settings.GEMINI_API_KEY)
                except ImportError:
                    import google.generativeai as genai_legacy
                    genai_legacy.configure(api_key=settings.GEMINI_API_KEY)
                    self._gemini_client = genai_legacy
        return self._gemini_client

    async def generate_response(
        self, 
        messages: List[Dict[str, str]], 
        provider: Optional[str] = None,
        system_instruction: Optional[str] = None
    ) -> str:
        """
        Generate a text response based on system instructions and chat messages.
        Routes to the requested provider or falls back to the configured default.
        """
        selected_provider = (provider or self.default_provider).lower()
        
        # Format messages for the chosen model
        if selected_provider == "openai":
            client = self._get_openai_client()
            if client:
                try:
                    payload = []
                    if system_instruction:
                        payload.append({"role": "system", "content": system_instruction})
                    payload.extend(messages)
                    
                    response = await client.chat.completions.create(
                        model=settings.OPENAI_MODEL,
                        messages=payload,
                        temperature=0.7,
                    )
                    return response.choices[0].message.content or ""
                except Exception as e:
                    return f"[OpenAI Error: {str(e)}. Falling back to system processing.]"
            else:
                selected_provider = "gemini"  # Fallback to Gemini if OpenAI API Key is missing

        if selected_provider == "anthropic":
            client = self._get_anthropic_client()
            if client:
                try:
                    # System instruction goes to top-level parameter in Anthropic SDK
                    response = await client.messages.create(
                        model=settings.ANTHROPIC_MODEL,
                        max_tokens=4000,
                        system=system_instruction or "",
                        messages=messages,
                        temperature=0.7,
                    )
                    return response.content[0].text
                except Exception as e:
                    return f"[Anthropic Error: {str(e)}. Falling back to system processing.]"
            else:
                selected_provider = "gemini"  # Fallback to Gemini if Anthropic API Key is missing

        if selected_provider == "gemini" or selected_provider == "google":
            client = self._get_gemini_client()
            if client:
                try:
                    # Let's support both google-genai and google-generativeai APIs
                    if hasattr(client, "aio") or (hasattr(client, "models") and hasattr(client.models, "generate_content")):
                        # google-genai style (using Client)
                        # We convert the message roles: user -> user, assistant -> model
                        gemini_contents = []
                        for msg in messages:
                            role = "user" if msg["role"] == "user" else "model"
                            gemini_contents.append({"role": role, "parts": [{"text": msg["content"]}]})
                        
                        # Wait, for the standard new SDK, sync or async generation
                        # If aio is present, we can use: response = await client.aio.models.generate_content(...)
                        if hasattr(client, "aio"):
                            from google.genai import types
                            config = types.GenerateContentConfig(
                                system_instruction=system_instruction,
                                temperature=0.7,
                            )
                            response = await client.aio.models.generate_content(
                                model=settings.GEMINI_MODEL,
                                contents=gemini_contents,
                                config=config
                            )
                            return response.text or ""
                        else:
                            # Synchronous call
                            response = client.models.generate_content(
                                model=settings.GEMINI_MODEL,
                                contents=gemini_contents,
                                system_instruction=system_instruction
                            )
                            return response.text or ""
                    else:
                        # Legacy google-generativeai style
                        model = client.GenerativeModel(
                            model_name="gemini-1.5-flash" if "2.5" in settings.GEMINI_MODEL else settings.GEMINI_MODEL,
                            system_instruction=system_instruction
                        )
                        # We convert the messages to chat history
                        chat = model.start_chat(history=[])
                        last_msg = messages[-1]["content"] if messages else ""
                        for msg in messages[:-1]:
                            role = "user" if msg["role"] == "user" else "model"
                            # Add history
                            chat.history.append(
                                client.types.Content(
                                    role=role, 
                                    parts=[client.types.Part.from_text(text=msg["content"])]
                                )
                            )
                        
                        response = await chat.send_message_async(last_msg)
                        return response.text
                except Exception as e:
                    return f"[Gemini Error: {str(e)}. Falling back to system processing.]"

        # Safe mock response if no provider is configured/available
        return self._fallback_local_processing(messages, system_instruction)

    def _fallback_local_processing(self, messages: List[Dict[str, str]], system_instruction: Optional[str]) -> str:
        last_message = messages[-1]["content"] if messages else ""
        return (
            "🤖 [Local Assistant Standby Mode]\n\n"
            "This is a local simulated response. To enable full AI intelligence, please set one of "
            "OPENAI_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY in your environment variables.\n\n"
            f"Received system instructions: {system_instruction or 'None'}\n"
            f"Received user query: \"{last_message}\""
        )

    # Note Processing Multi-Agent Method
    async def generate_note_summary(self, transcript: str) -> Dict[str, Any]:
        """
        Agent that processes raw lecture/voice transcript, creates standard summaries, 
        organizes content into clean markdown, and suggests study questions.
        """
        system_instruction = (
            "You are an expert academic assistant agent. Your task is to process raw lecture audio transcript "
            "and create a perfectly formatted study note in Markdown format.\n"
            "Provide:\n"
            "1. A clear Title\n"
            "2. A concise Executive Summary\n"
            "3. Key Concepts Explained (bullet points with details)\n"
            "4. Main Takeaways\n"
            "5. 3 study/review questions with brief answers.\n"
            "Output the final note clearly."
        )
        messages = [{"role": "user", "content": f"Here is the lecture/voice memo transcript:\n\n{transcript}"}]
        
        note_markdown = await self.generate_response(messages, system_instruction=system_instruction)
        
        # Also try to extract a suitable brief title from it
        title = "Lecture Note"
        lines = [line.strip() for line in note_markdown.split("\n") if line.strip()]
        for line in lines:
            if line.startswith("# ") or line.startswith("## Title:"):
                title = line.replace("#", "").replace("Title:", "").strip()
                break
        
        return {
            "title": title,
            "content": note_markdown
        }

    # Assignment Extraction Multi-Agent Method
    async def extract_assignments(self, text: str) -> List[Dict[str, Any]]:
        """
        Agent that identifies tasks, assignments, deadlines, and courses in raw notes or transcript.
        Returns a JSON structure representing list of assignments.
        """
        system_instruction = (
            "You are an expert scheduler agent. Your task is to scan the text and identify any future "
            "homework, projects, tasks, exams, quizzes, or assignments mentioned.\n"
            "You must return the assignments ONLY as a valid JSON list. Each item in the list must have:\n"
            "- 'title': The name or action of the assignment/task\n"
            "- 'description': Short details or context about it\n"
            "- 'course': The specific academic course/subject if mentioned (otherwise null)\n"
            "- 'due_date': Estimate of the due date in ISO format YYYY-MM-DD (use standard relative timing "
            "assuming today is June 2nd, 2026 if relative terms like 'next Monday' are used; otherwise null)\n\n"
            "Example output format:\n"
            "[\n"
            "  {\n"
            "    \"title\": \"Read Chapter 5\",\n"
            "    \"description\": \"Complete reading before exam\",\n"
            "    \"course\": \"Biology 101\",\n"
            "    \"due_date\": \"2026-06-08\"\n"
            "  }\n"
            "]\n"
            "If no assignments are found, output an empty list: []\n"
            "Do not include any introductory or concluding text, only raw valid JSON."
        )
        
        messages = [{"role": "user", "content": f"Extract tasks from this text:\n\n{text}"}]
        raw_response = await self.generate_response(messages, system_instruction=system_instruction)
        
        # Clean JSON markdown blocks if present
        clean_response = raw_response.strip()
        if clean_response.startswith("```json"):
            clean_response = clean_response[7:]
        if clean_response.endswith("```"):
            clean_response = clean_response[:-3]
        clean_response = clean_response.strip()
        
        try:
            assignments = json.loads(clean_response)
            if isinstance(assignments, list):
                return assignments
            return []
        except Exception:
            # Fallback parsing or mock extraction if parsing fails
            return []

ai_router = AIRouter()
