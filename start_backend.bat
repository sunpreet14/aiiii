@echo off
echo ============================================
echo  AI Supply Chain v2 - BACKEND + ML SETUP
echo ============================================
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate
echo Installing dependencies...
pip install -r requirements.txt
if not exist data\shipments.csv (
    echo.
    echo Generating training datasets 60,000+ rows...
    python dataset_generator.py
)
if not exist models\delay_predictor.pkl (
    echo.
    echo Training 7 ML models...
    python ml_trainer.py
)
echo.
echo Starting FastAPI server on http://localhost:8000
echo API docs: http://localhost:8000/docs
echo.
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
