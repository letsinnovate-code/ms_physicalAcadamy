import mongoose, { Schema, Document } from 'mongoose';

export interface IEnrollment extends Document {
  userId: mongoose.Types.ObjectId;
  classId: mongoose.Types.ObjectId;
  status: 'active' | 'cancelled' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

const EnrollmentSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Enrollment must reference a user']
    },
    classId: {
      type: Schema.Types.ObjectId,
      ref: 'FitnessClass',
      required: [true, 'Enrollment must reference a fitness class']
    },
    status: {
      type: String,
      required: true,
      enum: ['active', 'cancelled', 'completed'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

// Form a unique compound index so a student cannot enroll twice in the same active class
EnrollmentSchema.index({ userId: 1, classId: 1 }, { unique: true });

export default mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
