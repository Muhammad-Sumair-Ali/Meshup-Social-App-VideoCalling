import { translate } from "google-translate-api-x";

export const translateText = async (req, res) => {
    try {
        const { text, targetLanguage } = req.body;

        if (!text || !targetLanguage) {
            return res.status(400).json({ message: "Text and targetLanguage are required" });
        }

        const result = await translate(text, { to: targetLanguage });

        res.status(200).json({
            translatedText: result.text,
            from: result.from.language.iso
        });
    } catch (error) {
        console.error("Error in translateText controller:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
