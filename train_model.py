"""\nCustom CNN Model Training Script for Facial Expression Recognition\n\nThis script provides functionality to train a custom CNN model on emotion datasets.\nSupports FER2013, CK+, and other emotion recognition datasets.\n\nUsage:\n    python train_model.py --dataset fer2013 --epochs 50 --batch-size 64\n"""

import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau
import numpy as np
import pandas as pd
import os
import argparse
from pathlib import Path
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
import cv2

class EmotionCNN:
    """Custom CNN model for emotion recognition"""
    
    def _init_(self, input_shape=(48, 48, 1), num_classes=7):
        self.input_shape = input_shape
        self.num_classes = num_classes
        self.model = None
        self.history = None
    
    def build_model(self):
        """Build CNN architecture"""
        model = models.Sequential([
            # Block 1
            layers.Conv2D(64, (3, 3), activation='relu', padding='same', input_shape=self.input_shape),
            layers.BatchNormalization(),
            layers.Conv2D(64, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            layers.Dropout(0.25),
            
            # Block 2
            layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            layers.Dropout(0.25),
            
            # Block 3
            layers.Conv2D(256, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.Conv2D(256, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            layers.Dropout(0.25),
            
            # Block 4
            layers.Conv2D(512, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.Conv2D(512, (3, 3), activation='relu', padding='same'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            layers.Dropout(0.25),
            
            # Dense layers
            layers.Flatten(),
            layers.Dense(512, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.5),
            layers.Dense(256, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.5),
            layers.Dense(self.num_classes, activation='softmax')
        ])
        
        self.model = model
        return model
    
    def compile_model(self, learning_rate=0.001):
        """Compile the model"""
        self.model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=learning_rate),
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
    
    def train(self, train_data, val_data, epochs=50, batch_size=64, model_save_path='models/'):
        """Train the model"""
        # Create model directory
        os.makedirs(model_save_path, exist_ok=True)
        
        # Callbacks
        checkpoint = ModelCheckpoint(
            os.path.join(model_save_path, 'emotion_model_best.h5'),
            monitor='val_accuracy',
            save_best_only=True,
            mode='max',
            verbose=1
        )
        
        early_stop = EarlyStopping(
            monitor='val_loss',
            patience=10,
            restore_best_weights=True,
            verbose=1
        )
        
        reduce_lr = ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=1e-7,
            verbose=1
        )
        
        # Train
        self.history = self.model.fit(
            train_data,
            validation_data=val_data,
            epochs=epochs,
            batch_size=batch_size,
            callbacks=[checkpoint, early_stop, reduce_lr],
            verbose=1
        )
        
        # Save final model
        self.model.save(os.path.join(model_save_path, 'emotion_model_final.h5'))
        
        return self.history
    
    def plot_history(self, save_path='training_history.png'):
        """Plot training history"""
        if self.history is None:
            print("No training history available")
            return
        
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 5))
        
        # Plot accuracy
        ax1.plot(self.history.history['accuracy'], label='Train Accuracy')
        ax1.plot(self.history.history['val_accuracy'], label='Val Accuracy')
        ax1.set_title('Model Accuracy')
        ax1.set_xlabel('Epoch')
        ax1.set_ylabel('Accuracy')
        ax1.legend()
        ax1.grid(True)
        
        # Plot loss
        ax2.plot(self.history.history['loss'], label='Train Loss')
        ax2.plot(self.history.history['val_loss'], label='Val Loss')
        ax2.set_title('Model Loss')
        ax2.set_xlabel('Epoch')
        ax2.set_ylabel('Loss')
        ax2.legend()
        ax2.grid(True)
        
        plt.tight_layout()
        plt.savefig(save_path)
        print(f"Training history saved to {save_path}")

def load_fer2013_data(csv_path):
    """\n    Load FER2013 dataset from CSV file.\n    \n    Download FER2013 from: https://www.kaggle.com/datasets/msambare/fer2013\n    or https://www.kaggle.com/datasets/deadskull7/fer2013\n    """
    print(f"Loading FER2013 dataset from {csv_path}...")
    df = pd.read_csv(csv_path)
    
    # Convert pixel strings to numpy arrays
    pixels = df['pixels'].tolist()
    images = np.array([np.fromstring(pixel, sep=' ').reshape(48, 48, 1) for pixel in pixels])
    images = images / 255.0  # Normalize
    
    # Convert labels to categorical
    emotions = pd.get_dummies(df['emotion']).values
    
    # Split by Usage column if available
    if 'Usage' in df.columns:
        train_mask = df['Usage'] == 'Training'
        val_mask = df['Usage'] == 'PublicTest'
        test_mask = df['Usage'] == 'PrivateTest'
        
        X_train = images[train_mask]
        y_train = emotions[train_mask]
        X_val = images[val_mask]
        y_val = emotions[val_mask]
        X_test = images[test_mask]
        y_test = emotions[test_mask]
    else:
        # Manual split
        X_train, X_temp, y_train, y_temp = train_test_split(images, emotions, test_size=0.2, random_state=42)
        X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp, test_size=0.5, random_state=42)
    
    print(f"Train samples: {len(X_train)}")
    print(f"Validation samples: {len(X_val)}")
    print(f"Test samples: {len(X_test)}")
    
    return (X_train, y_train), (X_val, y_val), (X_test, y_test)

def create_data_generators(X_train, y_train, X_val, y_val, batch_size=64):
    """Create data generators with augmentation"""
    train_datagen = ImageDataGenerator(
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        horizontal_flip=True,
        zoom_range=0.2,
        shear_range=0.2,
        fill_mode='nearest'
    )
    
    val_datagen = ImageDataGenerator()
    
    train_generator = train_datagen.flow(X_train, y_train, batch_size=batch_size)
    val_generator = val_datagen.flow(X_val, y_val, batch_size=batch_size)
    
    return train_generator, val_generator

def main():
    parser = argparse.ArgumentParser(description='Train emotion recognition model')
    parser.add_argument('--dataset', type=str, default='fer2013', help='Dataset to use (fer2013, custom)')
    parser.add_argument('--data-path', type=str, default='data/fer2013.csv', help='Path to dataset')
    parser.add_argument('--epochs', type=int, default=50, help='Number of epochs')
    parser.add_argument('--batch-size', type=int, default=64, help='Batch size')
    parser.add_argument('--learning-rate', type=float, default=0.001, help='Learning rate')
    parser.add_argument('--model-save-path', type=str, default='models/', help='Path to save models')
    
    args = parser.parse_args()
    
    # Load data
    if args.dataset == 'fer2013':
        (X_train, y_train), (X_val, y_val), (X_test, y_test) = load_fer2013_data(args.data_path)
    else:
        raise ValueError(f"Dataset {args.dataset} not supported")
    
    # Create data generators
    train_gen, val_gen = create_data_generators(X_train, y_train, X_val, y_val, args.batch_size)
    
    # Build and train model
    emotion_model = EmotionCNN(input_shape=(48, 48, 1), num_classes=7)
    emotion_model.build_model()
    emotion_model.compile_model(learning_rate=args.learning_rate)
    
    print("\nModel Summary:")
    emotion_model.model.summary()
    
    print("\nStarting training...")
    emotion_model.train(
        train_gen,
        val_gen,
        epochs=args.epochs,
        batch_size=args.batch_size,
        model_save_path=args.model_save_path
    )
    
    # Plot training history
    emotion_model.plot_history(os.path.join(args.model_save_path, 'training_history.png'))
    
    # Evaluate on test set
    print("\nEvaluating on test set...")
    test_loss, test_accuracy = emotion_model.model.evaluate(X_test, y_test, verbose=1)
    print(f"Test Loss: {test_loss:.4f}")
    print(f"Test Accuracy: {test_accuracy:.4f}")
    
    print("\nTraining completed successfully!")

if _name_ == '_main_':
    main()