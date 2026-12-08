import mongoose from 'mongoose';

const SearchSchema = new mongoose.Schema(
  {
    query: { type: String, required: true, unique: true, trim: true },
    count: { type: Number, default: 1 },
    lastSearched: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.Search || mongoose.model('Search', SearchSchema);
