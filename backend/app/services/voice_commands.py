import json
from typing import Dict, Any, Optional
from app.services.ai_router import ai_router

class VoiceCommandsService:
    async def parse_command(self, transcript: str) -> Dict[str, Any]:
        """
        Parses a transcript to identify voice commands like:
        - "Create an assignment for [Course] called [Title] due [Date]"
        - "Create a note titled [Title] with content [Content]"
        - "Search my notes/assignments for [Query]"
        
        Returns a dict indicating the detected intent and extracted parameters:
        {
            "intent": "create_assignment" | "create_note" | "search" | "unknown",
            "parameters": { ... }
        }
        """
        system_instruction = (
            "You are an expert command-parsing agent for a student assistant voice system.\n"
            "Analyze the transcript and determine if the student is issuing a command to perform a task "
            "like creating an assignment, creating a note, searching for something, or if it is just a standard note/query.\n\n"
            "Allowed intents:\n"
            "1. 'create_assignment'\n"
            "   Parameters: 'title' (str), 'description' (str, optional), 'course' (str, optional), 'due_date' (str as YYYY-MM-DD, optional)\n"
            "2. 'create_note'\n"
            "   Parameters: 'title' (str), 'content' (str)\n"
            "3. 'search'\n"
            "   Parameters: 'query' (str), 'type' (str: 'note' | 'assignment' | 'all')\n"
            "4. 'unknown' (when it's just raw conversation, lecture notes, or not a direct command)\n\n"
            "Output the parsed command ONLY as a valid JSON object with the format:\n"
            "{\n"
            "  \"intent\": \"intent_name\",\n"
            "  \"parameters\": {}\n"
            "}\n"
            "Use today's date of June 2nd, 2026 for any relative calculations (e.g. 'due tomorrow' = '2026-06-03').\n"
            "Do not include any introductory or concluding text, only raw valid JSON."
        )

        messages = [{"role": "user", "content": f"Parse this voice command: \"{transcript}\""}]
        raw_response = await ai_router.generate_response(messages, system_instruction=system_instruction)
        
        # Clean JSON markdown blocks if present
        clean_response = raw_response.strip()
        if clean_response.startswith("```json"):
            clean_response = clean_response[7:]
        if clean_response.endswith("```"):
            clean_response = clean_response[:-3]
        clean_response = clean_response.strip()
        
        try:
            parsed = json.loads(clean_response)
            if "intent" in parsed and "parameters" in parsed:
                return parsed
        except Exception:
            pass
            
        return {"intent": "unknown", "parameters": {}}

voice_commands_service = VoiceCommandsService()
