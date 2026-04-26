import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema(
  {
    _id: false,
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: { type: String, required: true, enum: ['todo', 'in-progress', 'done'] },
    priority: { type: String, required: true, enum: ['low', 'medium', 'high'] },
    assignee: { type: String, default: '' },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    tasks: { type: [TaskSchema], default: [] },
  },
  { timestamps: true }
);

export const Project = mongoose.model('Project', projectSchema);

