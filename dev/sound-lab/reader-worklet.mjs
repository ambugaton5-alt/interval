import {createReader} from './sampler.mjs';

class SessionReader extends AudioWorkletProcessor {
  constructor({processorOptions}) {
    super();
    this.reader = createReader(processorOptions);
  }
  process(inputs, outputs) {
    this.reader.read(outputs[0][0]);
    return true;
  }
}
registerProcessor('session-reader', SessionReader);
