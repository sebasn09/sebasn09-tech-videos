import { Audio } from "@remotion/media";
import { staticFile } from "remotion";
import { Captions } from "../../components/Captions";
import captions from "./data/captions.json";

/** Voice and captions of the whole episode, in narration time. */
export const Narration: React.FC = () => (
  <>
    <Audio name="Narration" src={staticFile("audio.mp3")} />
    <Captions captions={captions} />
  </>
);
