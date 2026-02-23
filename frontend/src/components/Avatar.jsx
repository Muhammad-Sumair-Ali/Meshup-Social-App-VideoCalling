const Avatar = ({ src, alt, className = "size-full" }) => {
    const fallbackImg = "https://avatar.iran.liara.run/public/job/operator/22"; // A nice default avatar

    return (
        <img
            src={src || fallbackImg}
            alt={alt || "User Avatar"}
            className={`${className} rounded-full object-cover`}
            onError={(e) => {
                e.target.src = fallbackImg;
            }}
        />
    );
};

export default Avatar;
