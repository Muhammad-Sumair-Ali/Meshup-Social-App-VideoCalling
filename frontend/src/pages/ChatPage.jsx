import { useEffect, useState } from "react";
import { useParams } from "react-router";
import useAuthUser from "../hooks/useAuthUser";
import { useQuery } from "@tanstack/react-query";
import { getStreamToken } from "../lib/api";

import {
  Channel,
  ChannelHeader,
  Chat,
  MessageInput,
  MessageList,
  MessageSimple,
  Thread,
  Window,
  useMessageContext,
} from "stream-chat-react";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";

import ChatLoader from "../components/loaders/ChatLoader";
import CallButton from "../components/CallButton";
import { translateText } from "../lib/api";
import { LanguagesIcon } from "lucide-react";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const CustomMessage = (props) => {
  const { message } = useMessageContext();
  const [translation, setTranslation] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const { authUser } = useAuthUser();

  const handleTranslate = async () => {
    try {
      setIsTranslating(true);
      // Translate to user's native language
      const targetLang = authUser?.nativeLanguage || "en";
      const result = await translateText(message.text, targetLang);
      setTranslation(result.translatedText);
    } catch (error) {
      console.error("Translation error:", error);
      toast.error("Translation failed.");
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="flex flex-col">
      <MessageSimple {...props} />
      {translation && (
        <div className="bg-base-300 p-2 rounded-lg text-xs italic mt-1 ml-10  max-w-[50%] my-1 border-l-4 border-primary">
          <span className="font-bold non-italic mr-1 text-primary">Translation:</span>
          {translation}
        </div>
      )}
      {!translation && message.text && (
        <button
          onClick={handleTranslate}
          className="btn btn-ghost btn-xs w-fit ml-10 opacity-50 hover:opacity-100 flex gap-1"
          disabled={isTranslating}
        >
          <LanguagesIcon className="size-3" />
          {isTranslating ? "Translating..." : "Translate"}
        </button>
      )}
    </div>
  );
};

const ChatPage = () => {
  const { id: targetUserId } = useParams();

  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);

  const { authUser } = useAuthUser();

  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser, // this will run only when authUser is available
  });

  useEffect(() => {
    const initChat = async () => {
      console.log("tokenData:", tokenData);
      if (!tokenData?.token || !authUser) return;

      try {
        console.log("Initializing stream chat client...");

        const client = StreamChat.getInstance(STREAM_API_KEY);

        await client.connectUser(
          {
            id: authUser._id,
            name: authUser.fullName,
            image: authUser.profilePic || "https://avatar.iran.liara.run/public/job/operator/22",
          },
          tokenData.token
        );

        //
        const channelId = [authUser._id, targetUserId].sort().join("-");

        // you and me
        // if i start the chat => channelId: [myId, yourId]
        // if you start the chat => channelId: [yourId, myId]  => [myId,yourId]

        const currChannel = client.channel("messaging", channelId, {
          members: [authUser._id, targetUserId],
        });

        await currChannel.watch();

        setChatClient(client);
        setChannel(currChannel);
      } catch (error) {
        console.error("Error initializing chat:", error);
        toast.error("Could not connect to chat. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    initChat();
  }, [tokenData, authUser, targetUserId]);

  const handleVideoCall = () => {
    if (channel) {
      const callUrl = `${window.location.origin}/call/${channel.id}`;

      channel.sendMessage({
        text: `I've started a video call. Join me here: ${callUrl}`,
      });

      toast.success("Video call link sent successfully!");
    }
  };

  if (loading || !chatClient || !channel) return <ChatLoader />;

  return (
    <div className="h-[93vh]">
      <Chat client={chatClient}>
        <Channel channel={channel}>
          <div className="w-full relative">
            <CallButton handleVideoCall={handleVideoCall} />
            <Window>
              <ChannelHeader />
              <MessageList Message={CustomMessage} />
              <MessageInput focus />
            </Window>
          </div>
          <Thread />
        </Channel>
      </Chat>
    </div>
  );
};
export default ChatPage;