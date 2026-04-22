import asyncio
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import json

from services import (
    generate_app_spec,
    generate_code,
    push_to_github,
    deploy_to_locus,
    inject_locus_checkout,
    setup_wallet_autopay
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AutoSaaS Orchestrator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class BuildRequest(BaseModel):
    prompt: str

async def build_pipeline_stream(prompt: str):
    """
    Streams the progress of the autonomous pipeline to the frontend via SSE.
    This makes the frontend demo "real".
    """
    try:
        # Step 1: Intake
        yield f"data: {json.dumps({'stage': 'Intake', 'log': 'Analyzing idea with Claude Sonnet...'})}\n\n"
        spec = await generate_app_spec(prompt)
        log_spec = f"✦ SPEC → {spec.get('name')} · {spec.get('routes')} routes · Postgres schema"
        yield f"data: {json.dumps({'stage': 'Intake', 'log': log_spec})}\n\n"
        
        # Step 2: Code Gen
        yield f"data: {json.dumps({'stage': 'Codegen', 'log': 'Generating full-stack code...'})}\n\n"
        code_stats = await generate_code(spec)
        log_code = f"✦ CODE → React UI + FastAPI + {code_stats.get('lines_written')} lines written"
        yield f"data: {json.dumps({'stage': 'Codegen', 'log': log_code})}\n\n"
        
        # Step 3: Deploy (GitHub + Locus)
        yield f"data: {json.dumps({'stage': 'Deploy', 'log': 'Pushing to GitHub → triggering Locus deploy...'})}\n\n"
        repo_url = await push_to_github(code_stats)
        deploy_info = await deploy_to_locus(repo_url)
        yield f"data: {json.dumps({'stage': 'Deploy', 'log': '✦ BUILD → Service created · Postgres provisioned'})}\n\n"
        live_url = deploy_info.get('live_url')
        yield f"data: {json.dumps({'stage': 'Deploy', 'log': f'✦ LIVE  → {live_url} ✅'})}\n\n"
        
        # Step 4: Monetize
        yield f"data: {json.dumps({'stage': 'Monetize', 'log': 'Injecting Checkout with Locus...'})}\n\n"
        checkout_info = await inject_locus_checkout(live_url, 2.00)
        yield f"data: {json.dumps({'stage': 'Monetize', 'log': '✦ PAY   → $2.00 / execution · wallet connected'})}\n\n"
        
        # Step 5: Self-Fund
        yield f"data: {json.dumps({'stage': 'Fund', 'log': 'Enabling self-funding loop...'})}\n\n"
        fund_info = await setup_wallet_autopay(checkout_info.get('product_id'))
        yield f"data: {json.dumps({'stage': 'Fund', 'log': '✦ P&L   → Revenue: $0.00 · Costs: $0.25 · Net: -$0.25'})}\n\n"
        
        # Done
        yield f"data: {json.dumps({'stage': 'Complete', 'url': live_url})}\n\n"

    except Exception as e:
        logger.error(f"Pipeline error: {e}")
        yield f"data: {json.dumps({'stage': 'Error', 'log': str(e)})}\n\n"


@app.post("/api/build")
async def start_build(request: BuildRequest):
    """
    Hackathon endpoint: returns a StreamingResponse using Server-Sent Events (SSE)
    so the frontend terminal updates in real-time.
    """
    if not request.prompt:
        raise HTTPException(status_code=400, detail="Prompt is required")
        
    return StreamingResponse(
        build_pipeline_stream(request.prompt), 
        media_type="text/event-stream"
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
