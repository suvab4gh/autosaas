import asyncio
import random
import logging

logger = logging.getLogger(__name__)

# --- HACKATHON MOCK SERVICES ---
# These functions simulate the latency and responses of real external APIs.
# In production, swap these out with actual httpx calls to Claude/GitHub/Locus.

async def generate_app_spec(prompt: str) -> dict:
    """Simulates calling Claude to generate the architecture spec."""
    await asyncio.sleep(2.0)
    
    # Extract a dummy name based on the prompt
    name = "AppGenius AI"
    if "resume" in prompt.lower():
        name = "ResumeRank AI"
    elif "figma" in prompt.lower():
        name = "Figma2Tailwind"
        
    return {
        "name": name,
        "routes": random.randint(3, 8),
        "db": "postgres"
    }

async def generate_code(spec: dict) -> dict:
    """Simulates the LLM writing the actual code files."""
    await asyncio.sleep(3.5)
    return {
        "files_generated": ["App.jsx", "main.py", "schema.sql", "Dockerfile"],
        "lines_written": random.randint(600, 1500)
    }

async def push_to_github(code_stats: dict) -> str:
    """Simulates pushing to a dynamically created GitHub repo."""
    await asyncio.sleep(1.5)
    return "https://github.com/autosaas-agent/generated-app-123"

async def deploy_to_locus(repo_url: str) -> dict:
    """Simulates calling the Locus Build API to deploy."""
    await asyncio.sleep(2.5)
    # Generate a plausible Locus subdomain
    subdomain = repo_url.split('/')[-1]
    return {
        "project_id": "loc_prj_998877",
        "service_id": "loc_srv_web_123",
        "live_url": f"https://{subdomain}.locus.sh"
    }

async def inject_locus_checkout(live_url: str, price: float) -> dict:
    """Simulates calling Locus Checkout to create a product and inject the paywall."""
    await asyncio.sleep(1.5)
    return {
        "product_id": "prod_loc_555444",
        "price": price,
        "status": "injected"
    }

async def setup_wallet_autopay(product_id: str) -> dict:
    """Simulates configuring the Locus Wallet to auto-deduct hosting costs from the product's revenue."""
    await asyncio.sleep(1.0)
    return {
        "rule_id": "rule_auto_pay_001",
        "source": product_id,
        "target": "locus_hosting_bill",
        "status": "active"
    }
