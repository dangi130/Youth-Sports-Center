import mongoose from "mongoose";

const collegeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  code: String,
  address: String,
  mobile: String,
  type: {
    type: String,
    enum: ["gov", "private"]
  }
});

export default mongoose.model("College", collegeSchema);
