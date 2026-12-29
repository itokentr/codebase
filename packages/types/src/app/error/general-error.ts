export class GeneralError extends Error {
  constructor(error?: unknown, name?: string) {
    const isError = Error.isError(error);
    super(
      isError
        ? error.message
        : typeof error === 'string'
        ? error
        : JSON.stringify(error),
    );
    this.name = name ?? (isError ? error.name : undefined) ?? 'Error';

    Object.defineProperty(this, 'message', {
      configurable: true,
      enumerable: true,
      value: this.message,
      writable: true,
    });

    if (typeof error === 'object' && error !== null) {
      for (const k of Object.keys(error)) {
        try {
          if (!(k in this)) {
            (this as Error)[k as keyof Error] = error[k as keyof typeof error];
          }
        } catch {
          //
        }
      }
    }
  }

  override valueOf(): object {
    return JSON.parse(JSON.stringify(this)) as object;
  }
}
