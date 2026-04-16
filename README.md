# Video to Audio Converter & Splitter

A Node.js microservice that converts video files to MP3 and automatically splits the resulting audio if it exceeds a specified file size limit.

## Features

- **Video to MP3 Conversion**: Converts uploaded video files to high-quality mono MP3 at 16kHz.
- **Smart Splitting**: If the converted MP3 exceeds the maximum size limit (e.g., 25MB for AI processing services like OpenAI Whisper), the service automatically splits the audio into multiple chunks.
- **Configurable Parameters**: Customize the maximum file size and audio bitrate via the API request.
- **Static File Serving**: Serves the generated audio files via a static endpoint.

## Requirements

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- FFmpeg (automatically provided via `ffmpeg-static` package)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd VideoToAudioConverter
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Start the Server

```bash
node server.js
```

The server will start running on `http://localhost:3000`.

### API Endpoint

#### POST `/convert`

Converts a video file to MP3 and splits it if necessary.

**Request Body (multipart/form-data):**

- `file`: The video file to be converted (required).
- `maxSizeMB`: Maximum size in MB for each audio chunk (optional, default: `25`).
- `bitrateKbps`: Audio bitrate in Kbps (optional, default: `128`).

**Example using `curl`:**

```bash
curl -X POST http://localhost:3000/convert \
  -F "file=@/path/to/your/video.mp4" \
  -F "maxSizeMB=10" \
  -F "bitrateKbps=64"
```

**Response:**

```json
{
  "outputId": "9f2ed50c-a6b0-482f-9dd5-a474fd51dd4c",
  "chunks": [
    {
      "path": "outputs/9f2ed50c-a6b0-482f-9dd5-a474fd51dd4c_part0.mp3",
      "sizeMB": 9.5
    }
  ]
}
```

#### DELETE `/remove/:outputId`

Removes all files associated with a specific `outputId`, including the original video in `uploads/` and all generated MP3 files in `outputs/`.

**Example using `curl`:**

```bash
curl -X DELETE http://localhost:3000/remove/9f2ed50c-a6b0-482f-9dd5-a474fd51dd4c
```

**Response:**

```json
{
  "message": "All files associated with 9f2ed50c-a6b0-482f-9dd5-a474fd51dd4c have been removed.",
  "removedFiles": [
    "9f2ed50c-a6b0-482f-9dd5-a474fd51dd4c.mp4",
    "9f2ed50c-a6b0-482f-9dd5-a474fd51dd4c.mp3",
    "9f2ed50c-a6b0-482f-9dd5-a474fd51dd4c_part0.mp3"
  ]
}
```

### Accessing Files

The converted files are stored in the `outputs/` directory and can be accessed via:
`http://localhost:3000/files/<filename>`

## Project Structure

- `server.js`: The main application entry point containing the Express server and FFmpeg logic.
- `uploads/`: Temporary directory for uploaded video files.
- `outputs/`: Directory for the generated MP3 files.
- `package.json`: Project dependencies and configuration.

## License

This project is open-source and available under the MIT License.
