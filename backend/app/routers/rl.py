"""Reinforcement Learning simulation routes for Flappy Bird DQN and Mario DDQN."""

from __future__ import annotations

from fastapi import APIRouter

from app.schemas import (
    FlappyBirdRequest,
    FlappyBirdResponse,
    MarioSimulateRequest,
    MarioSimulateResponse,
)
from app.services import rl_agents

router = APIRouter(prefix="/api/ml", tags=["Reinforcement Learning"])


@router.post("/flappy-bird/simulate", response_model=FlappyBirdResponse)
def flappy_bird_simulate(payload: FlappyBirdRequest) -> FlappyBirdResponse:
    return rl_agents.simulate_flappy_bird(payload)


@router.post("/mario/simulate", response_model=MarioSimulateResponse)
def mario_simulate(payload: MarioSimulateRequest) -> MarioSimulateResponse:
    return rl_agents.simulate_mario(payload)
