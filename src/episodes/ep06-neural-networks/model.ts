/**
 * Made-up numbers of the example. There is no trained model behind them: they
 * only have to be consistent from one scene to the next.
 */

/** Three of the ten digits, so that the output layer stays readable. */
export const CLASSES = ["1", "7", "9"] as const;
/** Position of the 7 in CLASSES. */
export const EXPECTED = 1;
/** Position of the 1 in CLASSES: the first prediction is wrong. */
export const MISTAKE = 0;

/** Probability of each class for the 7, before and after training. */
export const BEFORE = [0.62, 0.27, 0.11] as const;
export const AFTER = [0.06, 0.91, 0.03] as const;

/** Error of the first prediction: -ln(0.27), the cross-entropy. */
export const FIRST_LOSS = -Math.log(BEFORE[EXPECTED]);
/** One weight before and after its first update: 0.8 - 0.5 x 0.6 = 0.5. */
export const UPDATE = { weight: 0.8, learningRate: 0.5, gradient: 0.6 };

/** Neurons in each layer. */
export const LAYERS = [5, 4, 4, CLASSES.length] as const;
export const OUTPUT = LAYERS.length - 1;

/** Number with one decimal, as it is written in Spanish. */
export const decimal = (value: number) => value.toFixed(1).replace(".", ",");
export const percent = (value: number) => `${Math.round(value * 100)} %`;
