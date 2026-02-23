import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserFriends, getFriendRequests, acceptFriendRequest } from "../lib/api";
import { UsersIcon, UserCheckIcon, MessageSquareIcon } from "lucide-react";
import { Link } from "react-router";
import Avatar from "../components/Avatar";
import toast from "react-hot-toast";

const FriendsPage = () => {
    const queryClient = useQueryClient();

    const { data: friends = [], isLoading: loadingFriends } = useQuery({
        queryKey: ["friends"],
        queryFn: getUserFriends,
    });

    const { data: friendRequestsData, isLoading: loadingRequests } = useQuery({
        queryKey: ["friendRequests"],
        queryFn: getFriendRequests,
    });

    const incomingRequests = friendRequestsData?.incomingReqs || [];

    const { mutate: acceptRequestMutation } = useMutation({
        mutationFn: acceptFriendRequest,
        onSuccess: () => {
            toast.success("Friend request accepted!");
            queryClient.invalidateQueries({ queryKey: ["friends"] });
            queryClient.invalidateQueries({ queryKey: ["friendRequests"] });
        },
        onError: () => {
            toast.error("Could not accept friend request.");
        },
    });

    if (loadingFriends || loadingRequests) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <span className="loading loading-spinner loading-lg" />
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="container mx-auto space-y-10">
                {/* FRIENDS SECTION */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <UsersIcon className="size-8 text-primary" />
                        <h1 className="text-3xl font-bold">My Friends</h1>
                    </div>

                    {friends.length === 0 ? (
                        <div className="card bg-base-200 p-8 text-center max-w-md mx-auto">
                            <p className="opacity-70 mb-4">You haven't added any friends yet.</p>
                            <Link to="/" className="btn btn-primary">
                                Discover People
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {friends.map((friend) => (
                                <div
                                    key={friend._id}
                                    className="card bg-base-200 hover:shadow-lg transition-all duration-300"
                                >
                                    <div className="card-body p-5 flex flex-row items-center gap-4">
                                        <div className="avatar size-14 rounded-full overflow-hidden border border-base-300">
                                            <Avatar src={friend.profilePic} alt={friend.fullName} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-lg truncate">{friend.fullName}</h3>
                                            <p className="text-xs opacity-60">
                                                {friend.nativeLanguage} • {friend.learningLanguage}
                                            </p>
                                        </div>
                                        <Link to={`/chat/${friend._id}`} className="btn btn-ghost btn-circle">
                                            <MessageSquareIcon className="size-5" />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* FRIEND REQUESTS SECTION */}
                <section className="pt-8 border-t border-base-300">
                    <div className="flex items-center gap-3 mb-6">
                        <UserCheckIcon className="size-8 text-secondary" />
                        <h2 className="text-2xl font-bold">Friend Requests</h2>
                    </div>

                    {incomingRequests.length === 0 ? (
                        <p className="opacity-60 text-center italic">No pending friend requests.</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {incomingRequests.map((req) => (
                                <div key={req._id} className="card bg-base-200 shadow-sm">
                                    <div className="card-body p-5">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="avatar size-12 rounded-full overflow-hidden">
                                                <Avatar src={req.sender.profilePic} alt={req.sender.fullName} />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-semibold truncate">{req.sender.fullName}</h3>
                                                <p className="text-xs opacity-60">Sent a request</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                className="btn btn-secondary btn-sm flex-1"
                                                onClick={() => acceptRequestMutation(req._id)}
                                            >
                                                Accept
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default FriendsPage;
