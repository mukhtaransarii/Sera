import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema({
  userId: {type: String},
  guestId: {type: String},
  title: {type: String},
  messages: {type: Array, default: []},
  pinned: {type: Boolean, default: false},
  tagId: {type: String, default: null},
  bookmarks: {type: Array, default: []}
}, {timestamps: true, versionKey: false})

// hot reload: remove the old model first, otherwise new fields are not saved
if (mongoose.models.chat) mongoose.deleteModel('chat')

const Chat = mongoose.model('chat', chatSchema);
export default Chat;
