import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import { hasImageKitConfig, uploadChatMedia } from "../lib/imagekit.js";
import { getReceiverSocketId, io } from "../lib/socket.js";


export async function getUsersForSidebar(req, res) {
    try{
        const loggedInUserId = req.user._id;
        const users = await User.find({_id: { $ne: loggedInUserId } }).select("-clerkId");
        res.status(200).json(users);
    }
    catch(error){
        console.error("Error fetching users for sidebar:", error.message);
        res.status(500).json({ error: "Failed to fetch users for sidebar" });
    }
}

export async function getConversationsForSidebar(req, res) {
    try{
        const loggedInUserId = req.user._id;
        // Implementation for fetching conversations for sidebar
        
        const conversations = await Message.aggregate([
            // 1. Find messages sent or received by logged-in user
            {
                $match: {
                    $or: [
                        { senderId: loggedInUserId },
                        { receiverId: loggedInUserId }
                    ]
                }
            },

            // 2. Sort messages by latest first
            {
                $sort: { createdAt: -1 }
            },

            // 3. Group messages by conversation partner
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ["$senderId", loggedInUserId] },
                            "$receiverId",
                            "$senderId"
                        ]
                    },
                    lastMessage: { $first: "$$ROOT" }
                }
            },

            // 4. Fetch conversation partner's profile
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },

            // 5. Convert user array into object
            {
                $unwind: "$user"
            },

            // 6. Hide Clerk ID
            {
                $project: {
                    "user.clerkId": 0
                }
            }
        ]);

        res.status(200).json(conversations);

    }
    catch(error){
        console.error("Error fetching conversations for sidebar:", error);
        res.status(500).json({ error: "Failed to fetch conversations for sidebar" });
    }
}

export async function getMessages(req, res) {
    try{
        const {id: userToChatId} = req.params;
        const myId = req.user._id;
        const messages = await Message.find({
            $and: [
                { $or: [
                    { senderId: myId, receiverId: userToChatId },
                    { senderId: userToChatId, receiverId: myId }
                ] },
                { deletedFor: { $nin: [myId] } },
            ]
        }).sort({ createdAt: 1 });
        res.status(200).json(messages);
    }
    catch(error){
        console.error("Error fetching messages:", error.message);
        res.status(500).json({ error: "Failed to fetch messages" });
    }
}

export async function deleteMessage(req, res) {
    try {
        const { id } = req.params;
        const deleteForEveryone = req.query.forEveryone === "true";
        const message = await Message.findById(id);
        if (!message) return res.status(404).json({ error: "Message not found" });

        const myId = String(req.user._id);
        const isParticipant = [String(message.senderId), String(message.receiverId)].includes(myId);
        if (!isParticipant) return res.status(403).json({ error: "Not allowed to delete this message" });

        if (deleteForEveryone) {
            if (String(message.senderId) !== myId) {
                return res.status(403).json({ error: "Only the sender can delete for everyone" });
            }
            message.deletedForEveryone = true;
            message.text = undefined;
            message.image = undefined;
            message.video = undefined;
            await message.save();

            const event = { messageId: id, forEveryone: true };
            const otherSocketId = getReceiverSocketId(message.receiverId);
            if (otherSocketId) io.to(otherSocketId).emit("messageDeleted", event);
            const mySocketId = getReceiverSocketId(message.senderId);
            if (mySocketId) io.to(mySocketId).emit("messageDeleted", event);
        } else {
            if (!message.deletedFor.some((userId) => String(userId) === myId)) {
                message.deletedFor.push(req.user._id);
                await message.save();
            }
        }

        res.status(200).json({ success: true, messageId: id, forEveryone: deleteForEveryone });
    } catch (error) {
        console.error("Error deleting message:", error.message);
        res.status(500).json({ error: "Failed to delete message" });
    }
}

export async function sendMessage(req, res) {
    try{
        const {text} = req.body;
        const {id: receiverId} = req.params;
        const senderId = req.user._id;
        let imageUrl;
        let videoUrl;
        if(req.file){
            if(!hasImageKitConfig()){
                return res.status(500).json({ error: "ImageKit configuration is missing" });
            }
            const url = await uploadChatMedia(req.file);
            if(req.file.mimetype.startsWith("video/")){
                videoUrl = url;
            }
            else imageUrl = url;
        }
        if (!text?.trim() && !imageUrl && !videoUrl) return res.status(400).json({ error: "Message cannot be empty" });
        const newMessage = new Message({ senderId, receiverId, text, image: imageUrl, video: videoUrl });
        await newMessage.save();
        const receiverSocketId = getReceiverSocketId(receiverId);
        if(receiverSocketId) io.to(receiverSocketId).emit("newMessage", newMessage);
        res.status(201).json(newMessage);
    }
    catch(error){
        console.error("Error sending message:", error);
        res.status(500).json({ error: "Failed to send message" });
    }
}
