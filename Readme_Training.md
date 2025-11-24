# Facial Expression Recognition - Model Training Guide

## Overview
This guide explains how to train custom CNN models for facial expression recognition using various datasets.

## Supported Datasets

### 1. FER2013 (Recommended)
- *Source*: [Kaggle FER2013](https://www.kaggle.com/datasets/msambare/fer2013)
- *Images*: 35,887 grayscale images (48x48 pixels)
- *Emotions*: 7 classes (angry, disgust, fear, happy, sad, surprise, neutral)
- *Format*: CSV file with pixels and emotion labels

### 2. CK+ (Extended Cohn-Kanade)
- *Source*: [CK+ Database](http://www.consortium.ri.cmu.edu/ckagree/)
- *Images*: 593 image sequences from 123 subjects
- *Emotions*: 7 classes
- *Format*: Image folders organized by subject and emotion

### 3. RAF-DB (Real-world Affective Faces Database)
- *Source*: [RAF-DB](http://www.whdeng.cn/raf/model1.html)
- *Images*: 29,672 facial images
- *Emotions*: 7 basic emotions
- *Format*: Image files with annotation

## Installation

### Required Libraries
bash
cd /app/backend
pip install tensorflow keras opencv-python scikit-learn matplotlib pandas numpy


## Training Process

### Step 1: Download Dataset

*For FER2013:*
1. Go to [Kaggle FER2013](https://www.kaggle.com/datasets/msambare/fer2013)
2. Download the dataset (requires Kaggle account)
3. Extract and place fer2013.csv in /app/backend/data/

### Step 2: Prepare Directory Structure
bash
mkdir -p /app/backend/data
mkdir -p /app/backend/models


### Step 3: Train the Model

*Basic Training:*
bash
python train_model.py --dataset fer2013 --data-path data/fer2013.csv --epochs 50


*Advanced Training with Custom Parameters:*
bash
python train_model.py \
    --dataset fer2013 \
    --data-path data/fer2013.csv \
    --epochs 100 \
    --batch-size 64 \
    --learning-rate 0.001 \
    --model-save-path models/


### Training Parameters

- --dataset: Dataset type (fer2013, custom)
- --data-path: Path to dataset file
- --epochs: Number of training epochs (default: 50)
- --batch-size: Batch size for training (default: 64)
- --learning-rate: Initial learning rate (default: 0.001)
- --model-save-path: Directory to save trained models (default: models/)

## Model Architecture

The custom CNN model includes:

### Architecture Details:
1. *Block 1*: 2x Conv2D(64) + BatchNorm + MaxPool + Dropout(0.25)
2. *Block 2*: 2x Conv2D(128) + BatchNorm + MaxPool + Dropout(0.25)
3. *Block 3*: 2x Conv2D(256) + BatchNorm + MaxPool + Dropout(0.25)
4. *Block 4*: 2x Conv2D(512) + BatchNorm + MaxPool + Dropout(0.25)
5. *Dense Layers*: 
   - Dense(512) + BatchNorm + Dropout(0.5)
   - Dense(256) + BatchNorm + Dropout(0.5)
   - Dense(7, softmax)

### Features:
- Batch Normalization for stable training
- Dropout for regularization
- Data Augmentation (rotation, shift, flip, zoom)
- Early Stopping to prevent overfitting
- Learning Rate Reduction on plateau

## Expected Results

### FER2013 Benchmark:
- *Training Accuracy*: 70-75%
- *Validation Accuracy*: 65-70%
- *Test Accuracy*: 60-68%

Note: FER2013 is challenging due to image quality and label noise

### CK+ Benchmark:
- *Training Accuracy*: 95-98%
- *Validation Accuracy*: 90-95%
- *Test Accuracy*: 88-94%

Note: CK+ has controlled conditions, leading to higher accuracy

## Output Files

After training, you'll get:

1. *emotion_model_best.h5*: Best model based on validation accuracy
2. *emotion_model_final.h5*: Final model after all epochs
3. *training_history.png*: Accuracy and loss plots

## Using Trained Model

### Load and Use in Server:
python
from tensorflow import keras
import numpy as np

# Load model
model = keras.models.load_model('models/emotion_model_best.h5')

# Predict
emotion_labels = ['angry', 'disgust', 'fear', 'happy', 'sad', 'surprise', 'neutral']
predictions = model.predict(preprocessed_image)
emotion_idx = np.argmax(predictions[0])
emotion = emotion_labels[emotion_idx]
confidence = predictions[0][emotion_idx]


### Convert to TensorFlow.js (for frontend):
bash
pip install tensorflowjs

tensorflowjs_converter \
    --input_format=keras \
    models/emotion_model_best.h5 \
    /app/frontend/public/models/


## Tips for Better Accuracy

1. *More Data*: Combine multiple datasets (FER2013 + CK+ + RAF-DB)
2. *Data Augmentation*: Increase augmentation for better generalization
3. *Transfer Learning*: Use pre-trained models (VGG, ResNet) as base
4. *Ensemble Methods*: Combine predictions from multiple models
5. *Balanced Dataset*: Ensure equal samples for each emotion class
6. *Preprocessing*: Apply face detection and alignment

## Troubleshooting

### Low Accuracy
- Increase epochs
- Adjust learning rate
- Add more data augmentation
- Try different architectures

### Overfitting
- Increase dropout rates
- Add more augmentation
- Reduce model complexity
- Use early stopping

### Out of Memory
- Reduce batch size
- Use gradient accumulation
- Train on GPU if available

## Pre-trained Models Available

The system also includes:

1. *FER Library*: Fast, lightweight emotion detection
2. *DeepFace*: Multiple backend options (VGG-Face, Facenet, OpenFace)
3. *Custom TensorFlow.js*: Browser-based emotion detection

## Resources

- [FER2013 Paper](https://arxiv.org/abs/1307.0414)
- [Emotion Recognition Tutorial](https://www.tensorflow.org/tutorials)
- [Data Augmentation Guide](https://keras.io/api/preprocessing/image/)
- [Transfer Learning](https://www.tensorflow.org/tutorials/images/transfer_learning)