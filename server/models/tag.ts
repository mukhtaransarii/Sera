import mongoose from 'mongoose';

// a tag is like a folder: one chat can be in one tag (chat.tagId)
const tagSchema = new mongoose.Schema({
  userId: {type: String, required: true},
  name: {type: String, required: true},
  color: {type: String, required: true}
}, {timestamps: true, versionKey: false})

// hot reload: remove the old model first, otherwise new fields are not saved
if (mongoose.models.tag) mongoose.deleteModel('tag')

const Tag = mongoose.model('tag', tagSchema);
export default Tag;
