export class NotFoundException extends Error {
  constructor(msg) {
    super(msg || 'No encontrado.');
    this.statusCode = 404;
  }
}
