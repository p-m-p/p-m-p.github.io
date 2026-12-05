// eslint-disable-next-line @typescript-eslint/no-explicit-any -- refactored in the next step
export function lazyInit(init: () => any) {
  let instance;

  return () => {
    if (instance === undefined) {
      instance = init();
    }

    return instance;
  };
}
