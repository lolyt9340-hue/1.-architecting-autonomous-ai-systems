import { useState } from 'react';
import { Copy, Check, ChevronDown, ChevronRight, FileCode2 } from 'lucide-react';
import type { Theme } from '../App';

interface Props {
  theme: Theme;
}

interface CodeFile {
  id: string;
  name: string;
  language: string;
  category: string;
  code: string;
}

const codeFiles: CodeFile[] = [
  {
    id: 'video-yml',
    name: '.github/workflows/video-architect.yml',
    language: 'yaml',
    category: 'GitHub Actions',
    code: `name: Viral Video Architect Pipeline
on:
  schedule:
    - cron: '0 */6 * * *'
  workflow_dispatch:
    inputs:
      force_run:
        description: Force pipeline run
        type: boolean
        default: false

env:
  SUPABASE_URL: \${{ secrets.SUPABASE_URL }}
  SUPABASE_KEY: \${{ secrets.SUPABASE_KEY }}
  GEMINI_KEYS: \${{ secrets.GEMINI_KEYS }}
  DEEPSEEK_KEYS: \${{ secrets.DEEPSEEK_KEYS }}
  HF_KEYS: \${{ secrets.HF_KEYS }}
  YOUTUBE_TOKEN: \${{ secrets.YOUTUBE_TOKEN }}
  INSTAGRAM_TOKEN: \${{ secrets.INSTAGRAM_TOKEN }}
  X_BEARER_TOKEN: \${{ secrets.X_BEARER_TOKEN }}
  FACEBOOK_TOKEN: \${{ secrets.FACEBOOK_TOKEN }}
  TIKTOK_TOKEN: \${{ secrets.TIKTOK_TOKEN }}
  TELEGRAM_BOT_TOKEN: \${{ secrets.TELEGRAM_BOT_TOKEN }}
  TELEGRAM_CHAT_ID: \${{ secrets.TELEGRAM_CHAT_ID }}

jobs:
  check-kill-switch:
    runs-on: ubuntu-latest
    outputs:
      halted: \${{ steps.check.outputs.halted }}
    steps:
      - name: Check Kill Switch
        id: check
        run: |
          STATUS=$(curl -s "\${{ env.SUPABASE_URL }}/rest/v1/kill_switch?select=active" \\
            -H "apikey: \${{ env.SUPABASE_KEY }}" \\
            -H "Authorization: Bearer \${{ env.SUPABASE_KEY }}")
          HALTED=$(echo "$STATUS" | python3 -c "import sys,json; print(json.load(sys.stdin)[0].get('active',False))")
          echo "halted=$HALTED" >> $GITHUB_OUTPUT
          if [ "$HALTED" = "True" ]; then
            echo "System halted by kill switch. Exiting."
            exit 1
          fi

  trend-harvest:
    needs: check-kill-switch
    if: needs.check-kill-switch.outputs.halted != 'True'
    runs-on: ubuntu-latest
    outputs:
      trends: \${{ steps.harvest.outputs.trends }}
    steps:
      - uses: actions/checkout@v4
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: pip install requests feedparser
      - name: Harvest Trends
        id: harvest
        run: python scripts/trend_harvest.py

  generate-content:
    needs: trend-harvest
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: |
          pip install requests moviepy Pillow edge-tts ffmpeg-python
          sudo apt-get update && sudo apt-get install -y ffmpeg
      - name: Generate Script
        run: python scripts/script_generator.py
      - name: Generate Visuals
        run: python scripts/visual_generator.py
      - name: Generate Voice
        run: python scripts/voice_generator.py
      - name: Synthesize Video
        run: python scripts/video_synthesizer.py
      - name: Upload Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: video-output
          path: output/

  distribute:
    needs: generate-content
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/download-artifact@v4
        with:
          name: video-output
          path: output/
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: pip install requests google-auth google-auth-oauthlib google-auth-httplib2 google-api-python-client
      - name: Distribute to Platforms
        run: python scripts/uploader.py
      - name: Notify Telegram
        if: always()
        run: python scripts/notify_telegram.py`,
  },
  {
    id: 'omni-dev-yml',
    name: '.github/workflows/omni-dev-trigger.yml',
    language: 'yaml',
    category: 'GitHub Actions',
    code: `name: Omni-Dev Self-Healing Agent
on:
  workflow_run:
    workflows: ["*"]
    types: [completed]
  issues:
    types: [opened, labeled]

jobs:
  auto-fix:
    if: |
      (github.event.workflow_run.conclusion == 'failure') ||
      (github.event_name == 'issues' && contains(github.event.issue.labels.*.name, 'auto-fix'))
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: \${{ secrets.GH_PAT }}
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install dependencies
        run: npm install @octokit/rest node-fetch
      - name: Run Bug Fixer Agent
        env:
          GH_TOKEN: \${{ secrets.GH_PAT }}
          GEMINI_KEYS: \${{ secrets.GEMINI_KEYS }}
          DEEPSEEK_KEYS: \${{ secrets.DEEPSEEK_KEYS }}
          SUPABASE_URL: \${{ secrets.SUPABASE_URL }}
          SUPABASE_KEY: \${{ secrets.SUPABASE_KEY }}
          FAILED_RUN_ID: \${{ github.event.workflow_run.id }}
          REPO: \${{ github.repository }}
        run: node scripts/bug-fixer.js
      - name: Notify Telegram
        if: always()
        run: node scripts/notify.js`,
  },
  {
    id: 'main-py',
    name: 'scripts/main.py',
    language: 'python',
    category: 'Video Architect',
    code: `"""
VAYU.ai Viral Video Architect - Main Pipeline Orchestrator
Runs all 8 steps: Trend -> Script -> Visual -> Voice -> Video -> SEO -> Upload -> Feedback
"""
import os, sys, json, time, hashlib, logging
from datetime import datetime
from typing import Optional

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("vayu-pipeline")

# === API KEY ROTATION ===
class KeyRotator:
    def __init__(self, keys_env: str):
        self.keys = [k.strip() for k in keys_env.split(",") if k.strip()]
        self.index = 0
        self.failures = {k: 0 for k in self.keys}

    def get_next(self) -> str:
        key = self.keys[self.index % len(self.keys)]
        self.index += 1
        return key

    def report_failure(self, key: str):
        self.failures[key] = self.failures.get(key, 0) + 1
        if self.failures[key] >= 3:
            self.keys = [k for k in self.keys if k != key]
            log.warning(f"Key {key[:8]}... removed after 3 failures")

    def report_success(self, key: str):
        self.failures[key] = 0

gemini_keys = KeyRotator(os.environ.get("GEMINI_KEYS", ""))
deepseek_keys = KeyRotator(os.environ.get("DEEPSEEK_KEYS", ""))
hf_keys = KeyRotator(os.environ.get("HF_KEYS", ""))

# === SUPABASE CLIENT ===
class SupabaseClient:
    def __init__(self):
        self.url = os.environ["SUPABASE_URL"]
        self.key = os.environ["SUPABASE_KEY"]
        self.headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
        }

    def insert(self, table: str, data: dict) -> dict:
        import requests
        r = requests.post(f"{self.url}/rest/v1/{table}", headers=self.headers, json=data)
        r.raise_for_status()
        return r.json()

    def query(self, table: str, params: dict = None) -> list:
        import requests
        r = requests.get(f"{self.url}/rest/v1/{table}", headers=self.headers, params=params or {})
        r.raise_for_status()
        return r.json()

db = SupabaseClient()

# === STEP 1: TREND HARVEST ===
def harvest_trends() -> list:
    log.info("Step 1: Harvesting trends...")
    import feedparser, requests
    trends = []
    sources = [
        ("google_trends", "https://trends.google.com/trends/trendingsearches/rss?geo=US"),
        ("youtube_trending", "https://www.youtube.com/feeds/videos.xml?playlist_id=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf"),
        ("reddit_popular", "https://www.reddit.com/r/popular.json"),
    ]
    for source_name, url in sources:
        try:
            if source_name == "reddit_popular":
                headers = {"User-Agent": "VAYU-bot/1.0"}
                r = requests.get(url, headers=headers, timeout=15)
                data = r.json()
                for post in data.get("data", {}).get("children", [])[:10]:
                    trends.append({
                        "source": source_name,
                        "title": post["data"]["title"],
                        "score": post["data"].get("score", 0),
                        "url": post["data"].get("url", ""),
                    })
            else:
                feed = feedparser.parse(url)
                for entry in feed.entries[:10]:
                    trends.append({
                        "source": source_name,
                        "title": entry.get("title", ""),
                        "score": 0,
                        "url": entry.get("link", ""),
                    })
        except Exception as e:
            log.error(f"Trend source {source_name} failed: {e}")
    seen = set()
    unique = []
    for t in trends:
        h = hashlib.md5(t["title"].lower().encode()).hexdigest()
        if h not in seen:
            seen.add(h)
            unique.append(t)
    db.insert("trends", {"trends": unique, "harvested_at": datetime.utcnow().isoformat()})
    log.info(f"Harvested {len(unique)} unique trends")
    return unique

# === STEP 2: SCRIPT GENERATION ===
def generate_script(trends: list) -> dict:
    log.info("Step 2: Generating script...")
    import requests
    top_trend = trends[0]["title"] if trends else "technology news today"
    prompt = f"""Create a viral short-form video script about: {top_trend}
Structure:
- 0-3s: Pattern-interrupt visual hook (describe the visual)
- 3-25s: Curiosity loop with value drops
- 25-50s: Emotional payoff + CTA loop
- Include: affiliate CTA, subscribe trigger
Return JSON: {{"hook": "...", "body": "...", "cta": "...", "title": "...", "description": "...", "hashtags": [...], "thumbnail_prompt": "..."}}"""

    for attempt in range(4):
        key = gemini_keys.get_next()
        try:
            r = requests.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key={key}",
                json={"contents": [{"parts": [{"text": prompt}]}]},
                timeout=30,
            )
            if r.status_code == 429:
                gemini_keys.report_failure(key)
                continue
            r.raise_for_status()
            text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
            script = json.loads(text.replace("\`\`\`json", "").replace("\`\`\`", "").strip())
            gemini_keys.report_success(key)
            db.insert("scripts", {"script": script, "trend": top_trend, "created_at": datetime.utcnow().isoformat()})
            log.info("Script generated successfully")
            return script
        except Exception as e:
            gemini_keys.report_failure(key)
            log.error(f"Script gen attempt {attempt+1} failed: {e}")
    raise RuntimeError("All script generation attempts failed")

# === STEP 3: VISUAL GENERATION ===
def generate_visuals(script: dict) -> list:
    log.info("Step 3: Generating visuals via Hugging Face...")
    import requests
    scenes = []
    prompts = [
        script.get("thumbnail_prompt", "cinematic tech background"),
        "abstract digital art futuristic",
        "modern city skyline neon lights",
    ]
    for i, prompt in enumerate(prompts):
        for attempt in range(4):
            key = hf_keys.get_next()
            try:
                r = requests.post(
                    "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",
                    headers={"Authorization": f"Bearer {key}"},
                    json={"inputs": prompt, "parameters": {"width": 1080, "height": 1920}},
                    timeout=120,
                )
                if r.status_code == 503:
                    wait = r.json().get("estimated_time", 20)
                    time.sleep(min(wait, 60))
                    continue
                if r.status_code == 429:
                    hf_keys.report_failure(key)
                    continue
                r.raise_for_status()
                path = f"output/scene_{i}.png"
                os.makedirs("output", exist_ok=True)
                with open(path, "wb") as f:
                    f.write(r.content)
                scenes.append(path)
                hf_keys.report_success(key)
                log.info(f"Scene {i} generated: {path}")
                break
            except Exception as e:
                hf_keys.report_failure(key)
                log.error(f"Visual gen attempt {attempt+1} failed: {e}")
    return scenes

# === STEP 4: VOICE GENERATION ===
def generate_voice(script: dict) -> str:
    log.info("Step 4: Generating voice via Edge-TTS...")
    import asyncio, edge_tts
    text = f"{script['hook']} {script['body']} {script['cta']}"
    output_path = "output/voiceover.mp3"

    async def _generate():
        communicate = edge_tts.Communicate(text, "en-US-AndrewNeural", rate="+10%", pitch="+2Hz")
        await communicate.save(output_path)

    asyncio.run(_generate())
    log.info(f"Voice generated: {output_path}")
    return output_path

# === STEP 5: VIDEO SYNTHESIS ===
def synthesize_video(scenes: list, voice_path: str) -> str:
    log.info("Step 5: Synthesizing video with MoviePy...")
    from moviepy.editor import ImageClip, AudioFileClip, concatenate_videoclips, CompositeVideoClip, TextClip
    import random

    audio = AudioFileClip(voice_path)
    total_duration = audio.duration
    scene_duration = total_duration / max(len(scenes), 1)

    clips = []
    for i, scene_path in enumerate(scenes):
        clip = ImageClip(scene_path, duration=scene_duration)
        clip = clip.resize((1080, 1920))
        clip = clip.set_start(i * scene_duration)
        clips.append(clip)

    final = concatenate_videoclips(clips, method="compose")
    final = final.set_audio(audio)
    output_path = "output/final_video.mp4"
    final.write_videofile(output_path, fps=30, codec="libx264", audio_codec="aac")
    log.info(f"Video synthesized: {output_path}")
    return output_path

# === STEP 6: SEO METADATA ===
def generate_seo(script: dict) -> dict:
    log.info("Step 6: Generating SEO metadata...")
    hashtags = script.get("hashtags", [])[:30]
    return {
        "title": script["title"][:60],
        "description": script["description"] + "\\n\\n" + " ".join(f"#{h}" for h in hashtags),
        "tags": hashtags,
        "pinned_comment": "Subscribe for daily content! Hit the bell icon 🔔",
    }

# === STEP 7: DISTRIBUTION ===
def distribute(video_path: str, seo: dict):
    log.info("Step 7: Distributing to platforms...")
    from uploader import YouTubeUploader, InstagramUploader, XUploader, FacebookUploader
    results = {}
    uploaders = [
        ("youtube", YouTubeUploader()),
        ("instagram", InstagramUploader()),
        ("x", XUploader()),
        ("facebook", FacebookUploader()),
    ]
    for name, uploader in uploaders:
        try:
            result = uploader.upload(video_path, seo)
            results[name] = {"status": "success", "video_id": result}
            log.info(f"Uploaded to {name}: {result}")
        except Exception as e:
            results[name] = {"status": "failed", "error": str(e)}
            log.error(f"Upload to {name} failed: {e}")
    db.insert("videos", {
        "video_path": video_path,
        "seo": seo,
        "distributions": results,
        "uploaded_at": datetime.utcnow().isoformat(),
    })
    return results

# === STEP 8: FEEDBACK LOOP ===
def fetch_analytics():
    log.info("Step 8: Fetching analytics feedback...")
    top_videos = db.query("video_analytics", {"order": "views.desc", "limit": "10"})
    return top_videos

# === MAIN PIPELINE ===
def run_pipeline():
    log.info("=" * 60)
    log.info("VAYU.ai Video Pipeline - Starting")
    log.info("=" * 60)
    start = time.time()
    try:
        trends = harvest_trends()
        script = generate_script(trends)
        scenes = generate_visuals(script)
        voice = generate_voice(script)
        video = synthesize_video(scenes, voice)
        seo = generate_seo(script)
        results = distribute(video, seo)
        analytics = fetch_analytics()
        elapsed = time.time() - start
        log.info(f"Pipeline complete in {elapsed:.1f}s")
        return {"status": "success", "elapsed": elapsed, "results": results}
    except Exception as e:
        log.error(f"Pipeline failed: {e}")
        raise

if __name__ == "__main__":
    run_pipeline()`,
  },
  {
    id: 'uploader-py',
    name: 'scripts/uploader.py',
    language: 'python',
    category: 'Video Architect',
    code: `"""
VAYU.ai Multi-Platform Video Uploader
Supports: YouTube Shorts, Instagram Reels, X (Twitter), Facebook Reels, TikTok
"""
import os, json, time, logging
from typing import Optional
import requests

log = logging.getLogger("vayu-uploader")

class YouTubeUploader:
    def __init__(self):
        self.token = os.environ.get("YOUTUBE_TOKEN", "")
        self.refresh_token = os.environ.get("YOUTUBE_REFRESH_TOKEN", "")
        self.client_id = os.environ.get("YOUTUBE_CLIENT_ID", "")
        self.client_secret = os.environ.get("YOUTUBE_CLIENT_SECRET", "")

    def _refresh_access_token(self):
        r = requests.post("https://oauth2.googleapis.com/token", data={
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "refresh_token": self.refresh_token,
            "grant_type": "refresh_token",
        })
        r.raise_for_status()
        self.token = r.json()["access_token"]

    def upload(self, video_path: str, seo: dict) -> str:
        headers = {"Authorization": f"Bearer {self.token}"}
        # Step 1: Initialize resumable upload
        r = requests.post(
            "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
            headers={**headers, "Content-Type": "application/json"},
            json={
                "snippet": {
                    "title": seo["title"],
                    "description": seo["description"],
                    "tags": seo["tags"][:30],
                    "categoryId": "22",
                },
                "status": {
                    "privacyStatus": "public",
                    "selfDeclaredMadeForKids": False,
                },
            },
        )
        if r.status_code == 401:
            self._refresh_access_token()
            return self.upload(video_path, seo)
        r.raise_for_status()
        upload_url = r.headers["Location"]
        # Step 2: Upload video file
        file_size = os.path.getsize(video_path)
        with open(video_path, "rb") as f:
            r = requests.put(
                upload_url,
                headers={"Content-Type": "video/mp4", "Content-Length": str(file_size)},
                data=f,
            )
        r.raise_for_status()
        video_id = r.json()["id"]
        return video_id


class InstagramUploader:
    def __init__(self):
        self.token = os.environ.get("INSTAGRAM_TOKEN", "")
        self.ig_user_id = os.environ.get("INSTAGRAM_USER_ID", "")

    def upload(self, video_path: str, seo: dict) -> str:
        # Step 1: Create container
        r = requests.post(
            f"https://graph.facebook.com/v18.0/{self.ig_user_id}/media",
            data={
                "video_url": video_path,
                "media_type": "REELS",
                "caption": seo["description"],
                "access_token": self.token,
            },
        )
        r.raise_for_status()
        container_id = r.json()["id"]
        # Step 2: Check status
        for _ in range(30):
            time.sleep(10)
            r = requests.get(
                f"https://graph.facebook.com/v18.0/{container_id}",
                params={"fields": "status_code", "access_token": self.token},
            )
            if r.json().get("status_code") == "FINISHED":
                break
        # Step 3: Publish
        r = requests.post(
            f"https://graph.facebook.com/v18.0/{self.ig_user_id}/media_publish",
            data={"creation_id": container_id, "access_token": self.token},
        )
        r.raise_for_status()
        return r.json()["id"]


class XUploader:
    def __init__(self):
        self.bearer = os.environ.get("X_BEARER_TOKEN", "")
        self.api_key = os.environ.get("X_API_KEY", "")
        self.api_secret = os.environ.get("X_API_SECRET", "")
        self.access_token = os.environ.get("X_ACCESS_TOKEN", "")
        self.access_secret = os.environ.get("X_ACCESS_SECRET", "")

    def upload(self, video_path: str, seo: dict) -> str:
        import base64
        # Step 1: Initialize upload
        file_size = os.path.getsize(video_path)
        r = requests.post(
            "https://upload.twitter.com/1.1/media/upload.json",
            headers={"Authorization": f"Bearer {self.bearer}"},
            data={
                "command": "INIT",
                "total_bytes": file_size,
                "media_type": "video/mp4",
                "media_category": "tweet_video",
            },
        )
        r.raise_for_status()
        media_id = r.json()["media_id_string"]
        # Step 2: Append chunks
        with open(video_path, "rb") as f:
            chunk_size = 5 * 1024 * 1024
            segment = 0
            while True:
                chunk = f.read(chunk_size)
                if not chunk:
                    break
                requests.post(
                    "https://upload.twitter.com/1.1/media/upload.json",
                    headers={"Authorization": f"Bearer {self.bearer}"},
                    data={"command": "APPEND", "media_id": media_id, "segment_index": segment},
                    files={"media": chunk},
                )
                segment += 1
        # Step 3: Finalize
        r = requests.post(
            "https://upload.twitter.com/1.1/media/upload.json",
            headers={"Authorization": f"Bearer {self.bearer}"},
            data={"command": "FINALIZE", "media_id": media_id},
        )
        r.raise_for_status()
        # Step 4: Post tweet
        r = requests.post(
            "https://api.twitter.com/2/tweets",
            headers={
                "Authorization": f"Bearer {self.bearer}",
                "Content-Type": "application/json",
            },
            json={"text": seo["title"], "media": {"media_ids": [media_id]}},
        )
        r.raise_for_status()
        return r.json()["data"]["id"]


class FacebookUploader:
    def __init__(self):
        self.token = os.environ.get("FACEBOOK_TOKEN", "")
        self.page_id = os.environ.get("FACEBOOK_PAGE_ID", "")

    def upload(self, video_path: str, seo: dict) -> str:
        file_size = os.path.getsize(video_path)
        # Step 1: Initialize
        r = requests.post(
            f"https://graph-video.facebook.com/v18.0/{self.page_id}/video_reels",
            data={
                "upload_phase": "start",
                "access_token": self.token,
            },
        )
        r.raise_for_status()
        video_id = r.json()["video_id"]
        upload_url = r.json()["upload_url"]
        # Step 2: Upload
        with open(video_path, "rb") as f:
            r = requests.post(upload_url, files={"source": f})
        r.raise_for_status()
        # Step 3: Finish
        r = requests.post(
            f"https://graph-video.facebook.com/v18.0/{self.page_id}/video_reels",
            data={
                "upload_phase": "finish",
                "video_id": video_id,
                "title": seo["title"],
                "description": seo["description"],
                "access_token": self.token,
            },
        )
        r.raise_for_status()
        return video_id`,
  },
  {
    id: 'bug-fixer',
    name: 'scripts/bug-fixer.js',
    language: 'javascript',
    category: 'Omni-Dev Agent',
    code: `/**
 * VAYU.ai Omni-Dev Self-Healing Bug Fixer Agent
 * Reads failed GitHub Action logs, sends to LLM, applies fix via PR
 */
const { Octokit } = require("@octokit/rest");

// === API KEY ROTATION ===
class KeyRotator {
  constructor(keysEnv) {
    this.keys = (keysEnv || "").split(",").map(k => k.trim()).filter(Boolean);
    this.index = 0;
    this.failures = {};
  }
  getNext() {
    const key = this.keys[this.index % this.keys.length];
    this.index++;
    return key;
  }
  reportFailure(key) {
    this.failures[key] = (this.failures[key] || 0) + 1;
    if (this.failures[key] >= 3) {
      this.keys = this.keys.filter(k => k !== key);
      console.warn(\`Key \${key.slice(0, 8)}... removed after 3 failures\`);
    }
  }
  reportSuccess(key) {
    this.failures[key] = 0;
  }
}

const geminiKeys = new KeyRotator(process.env.GEMINI_KEYS);
const deepseekKeys = new KeyRotator(process.env.DEEPSEEK_KEYS);

const octokit = new Octokit({ auth: process.env.GH_TOKEN });
const [owner, repo] = (process.env.REPO || "").split("/");
const runId = process.env.FAILED_RUN_ID;

// === FETCH FAILED JOB LOGS ===
async function fetchFailedLogs() {
  const { data: jobs } = await octokit.actions.listJobsForWorkflowRun({
    owner, repo, run_id: parseInt(runId),
  });
  const failedJobs = jobs.jobs.filter(j => j.conclusion === "failure");
  let logs = "";
  for (const job of failedJobs) {
    const { data: logData } = await octokit.actions.downloadJobLogsForWorkflowRun({
      owner, repo, job_id: job.id,
    });
    logs += \`\\n=== Job: \${job.name} ===\\n\${logData}\\n\`;
  }
  return logs;
}

// === FETCH RELEVANT SOURCE FILES ===
async function fetchSourceFiles() {
  const { data: contents } = await octokit.repos.getContent({
    owner, repo, path: "scripts",
  });
  const files = {};
  for (const item of contents) {
    if (item.type === "file" && (item.name.endsWith(".py") || item.name.endsWith(".js"))) {
      const { data: fileData } = await octokit.repos.getContent({
        owner, repo, path: item.path,
      });
      files[item.path] = Buffer.from(fileData.content, "base64").toString("utf-8");
    }
  }
  return files;
}

// === LLM FIX GENERATION ===
async function generateFix(errorLogs, sourceFiles) {
  const fileContents = Object.entries(sourceFiles)
    .map(([path, content]) => \`--- \${path} ---\\n\${content}\`)
    .join("\\n\\n");

  const prompt = \`You are an expert bug-fixing agent. Analyze the error logs and source files below.
Return ONLY a unified diff patch that fixes the issues. No explanations. No markdown.

ERROR LOGS:
\${errorLogs}

SOURCE FILES:
\${fileContents}

Return the unified diff patch now:\`;

  // Try Gemini first, then DeepSeek
  for (let attempt = 0; attempt < 4; attempt++) {
    const key = geminiKeys.getNext();
    try {
      const res = await fetch(
        \`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=\${key}\`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.1, maxOutputTokens: 8192 },
          }),
        }
      );
      if (res.status === 429) {
        geminiKeys.reportFailure(key);
        continue;
      }
      const data = await res.json();
      const text = data.candidates[0].content.parts[0].text;
      geminiKeys.reportSuccess(key);
      return text.replace(/\`\`\`diff/g, "").replace(/\`\`\`/g, "").trim();
    } catch (e) {
      geminiKeys.reportFailure(key);
      console.error(\`Gemini attempt \${attempt + 1} failed:\`, e.message);
    }
  }

  // Fallback to DeepSeek
  for (let attempt = 0; attempt < 4; attempt++) {
    const key = deepseekKeys.getNext();
    try {
      const res = await fetch("https://api.deepseek.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: \`Bearer \${key}\` },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.1,
        }),
      });
      if (res.status === 429) {
        deepseekKeys.reportFailure(key);
        continue;
      }
      const data = await res.json();
      deepseekKeys.reportSuccess(key);
      return data.choices[0].message.content.replace(/\`\`\`diff/g, "").replace(/\`\`\`/g, "").trim();
    } catch (e) {
      deepseekKeys.reportFailure(key);
      console.error(\`DeepSeek attempt \${attempt + 1} failed:\`, e.message);
    }
  }
  throw new Error("All LLM attempts failed");
}

// === APPLY DIFF AND CREATE PR ===
async function applyDiffAndPR(diff) {
  const branchName = \`auto-fix/\${Date.now()}\`;
  const { data: mainRef } = await octokit.git.getRef({ owner, repo, ref: "heads/main" });
  await octokit.git.createRef({
    owner, repo, ref: \`refs/heads/\${branchName}\`, sha: mainRef.object.sha,
  });

  // Parse unified diff and apply changes
  const fileChanges = parseDiff(diff);
  for (const [filePath, newContent] of Object.entries(fileChanges)) {
    try {
      const { data: existing } = await octokit.repos.getContent({ owner, repo, path: filePath });
      await octokit.repos.createOrUpdateFileContents({
        owner, repo, path: filePath,
        message: \`auto-fix: resolve build failure in \${filePath}\`,
        content: Buffer.from(newContent).toString("base64"),
        sha: existing.sha,
        branch: branchName,
      });
    } catch (e) {
      console.error(\`Failed to update \${filePath}:\`, e.message);
    }
  }

  const { data: pr } = await octokit.pulls.create({
    owner, repo, title: \`[Auto-Fix] Resolve build failure #\${runId}\`,
    head: branchName, base: "main",
    body: \`Automated fix for failed workflow run [\${runId}](https://github.com/\${owner}/\${repo}/actions/runs/\${runId})\\n\\n\`\`\`diff\\n\${diff}\\n\`\`\`\`,
  });

  console.log(\`PR created: \${pr.html_url}\`);
  return pr;
}

// === SIMPLE DIFF PARSER ===
function parseDiff(diff) {
  const files = {};
  const sections = diff.split(/^diff --git /m).filter(Boolean);
  for (const section of sections) {
    const match = section.match(/b\\/(.+?)\\n/);
    if (!match) continue;
    const filePath = match[1];
    const lines = section.split("\\n");
    const content = [];
    for (const line of lines) {
      if (line.startsWith("+") && !line.startsWith("+++")) {
        content.push(line.slice(1));
      } else if (!line.startsWith("-") && !line.startsWith("@@") && !line.startsWith("index") && !line.startsWith("---") && !line.startsWith("+++")) {
        if (line.trim()) content.push(line);
      }
    }
    files[filePath] = content.join("\\n");
  }
  return files;
}

// === LOG TO SUPABASE ===
async function logFix(diff, prUrl, success) {
  await fetch(\`\${process.env.SUPABASE_URL}/rest/v1/omni_dev_history\`, {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_KEY,
      Authorization: \`Bearer \${process.env.SUPABASE_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      run_id: runId,
      repo: process.env.REPO,
      diff: diff,
      pr_url: prUrl,
      success: success,
      created_at: new Date().toISOString(),
    }),
  });
}

// === MAIN ===
async function main() {
  console.log("Omni-Dev Agent: Starting auto-fix...");
  try {
    const errorLogs = await fetchFailedLogs();
    if (!errorLogs.trim()) {
      console.log("No error logs found. Exiting.");
      return;
    }
    const sourceFiles = await fetchSourceFiles();
    const diff = await generateFix(errorLogs, sourceFiles);
    const pr = await applyDiffAndPR(diff);
    await logFix(diff, pr.html_url, true);
    console.log("Auto-fix complete. PR:", pr.html_url);
  } catch (e) {
    console.error("Auto-fix failed:", e.message);
    await logFix("", "", false);
    // Create escalation issue
    await octokit.issues.create({
      owner, repo,
      title: \`[ESCALATION] Auto-fix failed for run #\${runId}\`,
      body: \`The Omni-Dev agent was unable to fix this failure automatically.\\n\\nError: \${e.message}\`,
      labels: ["bug", "needs-human"],
    });
  }
}

main();`,
  },
  {
    id: 'supabase-sql',
    name: 'supabase/schema.sql',
    language: 'sql',
    category: 'Database',
    code: `-- VAYU.ai Supabase Database Schema
-- All tables with Row Level Security policies

-- === TRENDS TABLE ===
CREATE TABLE trends (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  trends JSONB NOT NULL DEFAULT '[]',
  harvested_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- === SCRIPTS TABLE ===
CREATE TABLE scripts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  script JSONB NOT NULL,
  trend TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- === VIDEOS TABLE ===
CREATE TABLE videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  video_path TEXT,
  seo JSONB,
  distributions JSONB,
  uploaded_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- === VIDEO ANALYTICS TABLE ===
CREATE TABLE video_analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  video_id UUID REFERENCES videos(id),
  platform TEXT NOT NULL,
  views INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  avg_view_duration FLOAT DEFAULT 0,
  ctr FLOAT DEFAULT 0,
  retention_curve JSONB DEFAULT '[]',
  fetched_at TIMESTAMPTZ DEFAULT NOW()
);

-- === AFFILIATE LINKS TABLE ===
CREATE TABLE affiliate_links (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  label TEXT,
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- === OMNI-DEV FIX HISTORY ===
CREATE TABLE omni_dev_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  run_id TEXT,
  repo TEXT,
  diff TEXT,
  pr_url TEXT,
  success BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- === KILL SWITCH TABLE ===
CREATE TABLE kill_switch (
  id INTEGER PRIMARY KEY DEFAULT 1,
  active BOOLEAN DEFAULT FALSE,
  reason TEXT,
  activated_at TIMESTAMPTZ,
  CHECK (id = 1)
);
INSERT INTO kill_switch (active) VALUES (FALSE);

-- === API KEY HEALTH TABLE ===
CREATE TABLE api_key_health (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  provider TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  status TEXT DEFAULT 'healthy' CHECK (status IN ('healthy', 'rate_limited', 'exhausted', 'revoked')),
  requests_today INTEGER DEFAULT 0,
  last_used TIMESTAMPTZ DEFAULT NOW(),
  last_error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- === ROW LEVEL SECURITY ===
ALTER TABLE trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE omni_dev_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE kill_switch ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_key_health ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read all
CREATE POLICY "authenticated_read_trends" ON trends FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_scripts" ON scripts FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_videos" ON videos FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_analytics" ON video_analytics FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_affiliates" ON affiliate_links FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_fixes" ON omni_dev_history FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_killswitch" ON kill_switch FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_apikeys" ON api_key_health FOR SELECT TO authenticated USING (true);

-- Service role can write (used by backend)
CREATE POLICY "service_write_trends" ON trends FOR ALL TO service_role USING (true);
CREATE POLICY "service_write_scripts" ON scripts FOR ALL TO service_role USING (true);
CREATE POLICY "service_write_videos" ON videos FOR ALL TO service_role USING (true);
CREATE POLICY "service_write_analytics" ON video_analytics FOR ALL TO service_role USING (true);
CREATE POLICY "service_write_affiliates" ON affiliate_links FOR ALL TO service_role USING (true);
CREATE POLICY "service_write_fixes" ON omni_dev_history FOR ALL TO service_role USING (true);
CREATE POLICY "service_write_killswitch" ON kill_switch FOR ALL TO service_role USING (true);
CREATE POLICY "service_write_apikeys" ON api_key_health FOR ALL TO service_role USING (true);

-- === PG_CRON JOBS ===
-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Reset API key counters daily at midnight
SELECT cron.schedule('reset-api-counters', '0 0 * * *',
  'UPDATE api_key_health SET requests_today = 0, status = ''healthy'' WHERE status = ''rate_limited'''
);

-- Cleanup old trends (keep 30 days)
SELECT cron.schedule('cleanup-trends', '0 2 * * *',
  'DELETE FROM trends WHERE created_at < NOW() - INTERVAL ''30 days'''
);

-- Cleanup old fix history (keep 90 days)
SELECT cron.schedule('cleanup-fixes', '0 3 * * 0',
  'DELETE FROM omni_dev_history WHERE created_at < NOW() - INTERVAL ''90 days'''
);`,
  },
  {
    id: 'env-example',
    name: '.env.example',
    language: 'bash',
    category: 'Configuration',
    code: `# ============================================
# VAYU.ai Environment Configuration
# Copy this file to .env and fill in your values
# NEVER commit .env to version control
# ============================================

# === SUPABASE ===
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
SUPABASE_SERVICE_KEY=your-supabase-service-role-key

# === LLM API KEYS (4-key rotation, comma-separated) ===
GEMINI_KEYS=key1,key2,key3,key4
DEEPSEEK_KEYS=key1,key2,key3,key4

# === HUGGING FACE (4-key rotation) ===
HF_KEYS=hf_key1,hf_key2,hf_key3,hf_key4

# === GITHUB ===
GH_PAT=ghp_your-personal-access-token
# Scopes: repo, workflow, read:org, admin:repo_hook

# === YOUTUBE DATA API v3 ===
YOUTUBE_CLIENT_ID=your-client-id.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=your-client-secret
YOUTUBE_TOKEN=your-access-token
YOUTUBE_REFRESH_TOKEN=your-refresh-token

# === INSTAGRAM GRAPH API ===
INSTAGRAM_TOKEN=your-instagram-access-token
INSTAGRAM_USER_ID=your-instagram-user-id

# === X (TWITTER) API v2 ===
X_BEARER_TOKEN=your-bearer-token
X_API_KEY=your-api-key
X_API_SECRET=your-api-secret
X_ACCESS_TOKEN=your-access-token
X_ACCESS_SECRET=your-access-secret

# === FACEBOOK GRAPH API ===
FACEBOOK_TOKEN=your-facebook-page-token
FACEBOOK_PAGE_ID=your-page-id

# === TIKTOK CONTENT POSTING API ===
TIKTOK_TOKEN=your-tiktok-access-token
TIKTOK_CLIENT_KEY=your-tiktok-client-key

# === TELEGRAM ALERTS ===
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
TELEGRAM_CHAT_ID=your-telegram-chat-id

# === VERCEL ===
VERCEL_TOKEN=your-vercel-token
VERCEL_ORG_ID=your-org-id
VERCEL_PROJECT_ID=your-project-id

# === UPTIMEROBOT ===
UPTIMEROBOT_API_KEY=your-uptimerobot-api-key
UPTIMEROBOT_MONITOR_ID=your-monitor-id`,
  },
  {
    id: 'n8n-workflow',
    name: 'n8n/omni-dev-workflow.json',
    language: 'json',
    category: 'n8n Workflow',
    code: `{
  "name": "VAYU Omni-Dev Self-Healing Agent",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "github-webhook",
        "responseMode": "lastNode",
        "options": {}
      },
      "id": "webhook-node",
      "name": "GitHub Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [250, 300]
    },
    {
      "parameters": {
        "conditions": {
          "string": [
            {
              "value1": "={{$json.action}}",
              "value2": "completed",
              "operation": "equal"
            }
          ]
        }
      },
      "id": "filter-failures",
      "name": "Filter: Is Failure?",
      "type": "n8n-nodes-base.filter",
      "typeVersion": 1,
      "position": [450, 300]
    },
    {
      "parameters": {
        "url": "={{$json.workflow_run.jobs_url}}",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "options": {}
      },
      "id": "fetch-jobs",
      "name": "Fetch Job Logs",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [650, 300]
    },
    {
      "parameters": {
        "jsCode": "const jobs = items[0].json.jobs.filter(j => j.conclusion === 'failure');\\nconst logs = jobs.map(j => j.name + ': ' + (j.output || 'no output')).join('\\\\n');\\nreturn [{json: {errorLogs: logs, repo: items[0].json.workflow_run.repository.full_name, runId: items[0].json.workflow_run.id}}];"
      },
      "id": "parse-logs",
      "name": "Parse Error Logs",
      "type": "n8n-nodes-base.code",
      "typeVersion": 1,
      "position": [850, 300]
    },
    {
      "parameters": {
        "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent",
        "method": "POST",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpQueryAuth",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "contents",
              "value": "={{JSON.stringify([{parts: [{text: 'Fix this error and return unified diff:\\n' + $json.errorLogs}]}])}}"
            }
          ]
        },
        "options": {}
      },
      "id": "llm-fix",
      "name": "LLM: Generate Fix",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1050, 300]
    },
    {
      "parameters": {
        "jsCode": "const text = items[0].json.candidates[0].content.parts[0].text;\\nconst diff = text.replace(/\`\`\`diff/g, '').replace(/\`\`\`/g, '').trim();\\nreturn [{json: {diff: diff, repo: $('Parse Error Logs').item.json.repo, runId: $('Parse Error Logs').item.json.runId}}];"
      },
      "id": "parse-diff",
      "name": "Parse Diff Output",
      "type": "n8n-nodes-base.code",
      "typeVersion": 1,
      "position": [1250, 300]
    },
    {
      "parameters": {
        "url": "=https://api.github.com/repos/{{$json.repo}}/git/refs/heads/main",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "options": {}
      },
      "id": "get-main-sha",
      "name": "Get Main Branch SHA",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1450, 300]
    },
    {
      "parameters": {
        "url": "=https://api.github.com/repos/{{$json.repo}}/git/refs",
        "method": "POST",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {"name": "ref", "value": "=refs/heads/auto-fix/{{$json.runId}}"},
            {"name": "sha", "value": "={{$json.object.sha}}"}
          ]
        },
        "options": {}
      },
      "id": "create-branch",
      "name": "Create Fix Branch",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1650, 300]
    },
    {
      "parameters": {
        "url": "=https://api.github.com/repos/{{$json.repo}}/pulls",
        "method": "POST",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {"name": "title", "value": "=[Auto-Fix] Resolve failure #{{$json.runId}}"},
            {"name": "head", "value": "=auto-fix/{{$json.runId}}"},
            {"name": "base", "value": "main"},
            {"name": "body", "value": "=Automated fix by VAYU Omni-Dev Agent"}
          ]
        },
        "options": {}
      },
      "id": "create-pr",
      "name": "Create Pull Request",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 3,
      "position": [1850, 300]
    },
    {
      "parameters": {
        "chatId": "={{$env.TELEGRAM_CHAT_ID}}",
        "text": "=🤖 VAYU Omni-Dev: Auto-fix PR created\\n\\nRepo: {{$json.repo}}\\nPR: {{$json.html_url}}\\nRun: {{$json.runId}}",
        "additionalFields": {}
      },
      "id": "notify-telegram",
      "name": "Notify Telegram",
      "type": "n8n-nodes-base.telegram",
      "typeVersion": 1,
      "position": [2050, 300]
    },
    {
      "parameters": {
        "operation": "insert",
        "tableId": "omni_dev_history",
        "fieldsUi": {
          "fieldValues": [
            {"fieldId": "run_id", "fieldValue": "={{$json.runId}}"},
            {"fieldId": "repo", "fieldValue": "={{$json.repo}}"},
            {"fieldId": "pr_url", "fieldValue": "={{$json.html_url}}"},
            {"fieldId": "success", "fieldValue": "true"}
          ]
        }
      },
      "id": "log-supabase",
      "name": "Log to Supabase",
      "type": "n8n-nodes-base.supabase",
      "typeVersion": 1,
      "position": [2250, 300]
    }
  ],
  "connections": {
    "GitHub Webhook": {"main": [[{"node": "Filter: Is Failure?", "type": "main", "index": 0}]]},
    "Filter: Is Failure?": {"main": [[{"node": "Fetch Job Logs", "type": "main", "index": 0}]]},
    "Fetch Job Logs": {"main": [[{"node": "Parse Error Logs", "type": "main", "index": 0}]]},
    "Parse Error Logs": {"main": [[{"node": "LLM: Generate Fix", "type": "main", "index": 0}]]},
    "LLM: Generate Fix": {"main": [[{"node": "Parse Diff Output", "type": "main", "index": 0}]]},
    "Parse Diff Output": {"main": [[{"node": "Get Main Branch SHA", "type": "main", "index": 0}]]},
    "Get Main Branch SHA": {"main": [[{"node": "Create Fix Branch", "type": "main", "index": 0}]]},
    "Create Fix Branch": {"main": [[{"node": "Create Pull Request", "type": "main", "index": 0}]]},
    "Create Pull Request": {"main": [[{"node": "Notify Telegram", "type": "main", "index": 0}]]},
    "Notify Telegram": {"main": [[{"node": "Log to Supabase", "type": "main", "index": 0}]]}
  },
  "settings": {"executionOrder": "v1"},
  "tags": [{"name": "vayu"}, {"name": "omni-dev"}, {"name": "self-healing"}]
}`,
  },
];

export default function CodeViewer({ theme }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedFile, setExpandedFile] = useState<string | null>(codeFiles[0].id);
  const [copied, setCopied] = useState<string | null>(null);

  const categories = ['All', ...new Set(codeFiles.map(f => f.category))];
  const filtered = selectedCategory === 'All' ? codeFiles : codeFiles.filter(f => f.category === selectedCategory);

  const cardBg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white border-gray-200';
  const mutedText = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';
  const codeBg = theme === 'dark' ? 'bg-gray-950' : 'bg-gray-900';

  const handleCopy = async (code: string, id: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold">Code Vault</h2>
        <p className={`text-sm ${mutedText} mt-1`}>Complete system codebase — copy-paste ready</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                : theme === 'dark'
                  ? 'bg-gray-800 text-gray-400 border border-gray-700 hover:border-gray-600'
                  : 'bg-gray-100 text-gray-600 border border-gray-200 hover:border-gray-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* File List */}
      <div className="space-y-3">
        {filtered.map((file) => (
          <div key={file.id} className={`rounded-2xl border ${cardBg} overflow-hidden`}>
            <button
              onClick={() => setExpandedFile(expandedFile === file.id ? null : file.id)}
              className={`w-full flex items-center justify-between p-4 text-left hover:${
                theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
              } transition-colors`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                  <FileCode2 size={16} className="text-cyan-400" />
                </div>
                <div>
                  <p className="text-sm font-medium font-mono">{file.name}</p>
                  <p className={`text-xs ${mutedText}`}>{file.category} • {file.language}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); handleCopy(file.code, file.id); }}
                  className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                >
                  {copied === file.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
                {expandedFile === file.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </div>
            </button>
            {expandedFile === file.id && (
              <div className={`${codeBg} overflow-x-auto`}>
                <pre className="p-4 text-xs leading-relaxed text-gray-300 font-mono whitespace-pre">
                  {file.code}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
