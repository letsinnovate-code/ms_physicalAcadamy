import mongoose, { Schema, Document } from 'mongoose';

export interface IFitnessClass extends Document {
  name: string;
  trainer: string;
  time: string;
  enrolled: number;
  maxCapacity: number;
  category: 'Strength' | 'Endurance' | 'Conditioning' | 'Recovery';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const FitnessClassSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a class name'],
      trim: true
    },
    trainer: {
      type: String,
      required: [true, 'Please add a trainer name'],
      trim: true
    },
    time: {
      type: String,
      required: [true, 'Please add scheduled time description']
    },
    enrolled: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Enrollments cannot be negative']
    },
    maxCapacity: {
      type: Number,
      required: [true, 'Please specify max class capacity'],
      default: 20
    },
    category: {
      type: String,
      required: true,
      enum: ['Strength', 'Endurance', 'Conditioning', 'Recovery'],
      default: 'Strength'
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    description: {
      type: String,
      required: [true, 'Please add class description']
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IFitnessClass>('FitnessClass', FitnessClassSchema);
