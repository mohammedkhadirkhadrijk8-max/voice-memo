import os
from typing import Optional
from app.core.config import settings

class TranscriptionService:
    def __init__(self):
        self._openai_client = None

    def _get_openai_client(self):
        if not self._openai_client:
            if settings.OPENAI_API_KEY:
                import openai
                self._openai_client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        return self._openai_client

    async def transcribe_audio(self, file_path: str) -> str:
        """
        Transcribes the audio file using OpenAI's Whisper API.
        If no API Key or an error occurs, falls back to a simulated mock transcription.
        """
        client = self._get_openai_client()
        if client:
            try:
                if not os.path.exists(file_path):
                    raise FileNotFoundError(f"Audio file not found at {file_path}")
                
                with open(file_path, "rb") as audio_file:
                    response = await client.audio.transcriptions.create(
                        model="whisper-1",
                        file=audio_file
                    )
                    return response.text
            except Exception as e:
                return f"[Transcription failed: {str(e)}. Falling back to local simulation.]\n" + self._get_mock_transcription(file_path)
        else:
            return self._get_mock_transcription(file_path)

    def _get_mock_transcription(self, file_path: str) -> str:
        filename = os.path.basename(file_path)
        return (
            f"This is a simulated transcription for the audio file '{filename}'.\n"
            f"The student was discussing assignment deadlines and note-taking guidelines. "
            f"Specifically: 'I have a Biology quiz due next Monday. I need to make sure I finish "
            f"reading Chapter 5 and review the lecture slides before then.'\n"
            f"This mock transcription can be fully customized or replaced by setting OPENAI_API_KEY."
        )

transcription_service = TranscriptionService()
