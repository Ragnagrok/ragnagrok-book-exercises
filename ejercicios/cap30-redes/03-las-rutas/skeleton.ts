/**
 * The request you'll hand to an agent: the routes of the workshop's server, by status code.
 *
 *   The exercises are flag, walk, filter and frame.
 *
 *   GET /                    200 (the HTML page)
 *   GET /exercises           200 (the list)
 *   GET /exercises/<id>      200 if the exercise exists, 404 if it doesn't
 *   GET /submissions         200 (the list)
 *   POST /submissions        201 if the body is JSON with a non-empty text `student`, a text
 *                            `exercise` and a boolean `passed`, and the exercise exists;
 *                            400 if the body isn't JSON or isn't a submission like that;
 *                            404 if it's a good submission of an exercise that doesn't exist
 *   Any other method on one of these paths: 405.
 *   Any other path: 404.
 *
 * Before the agent writes anything, you write the examples: a request (method, path, body)
 * and the status the server has to answer with.
 */
export interface Example {
  readonly method: string;
  readonly path: string;
  readonly body: string;
  readonly status: number;
}

/** Your examples for the routes. */
export const examples: readonly Example[] = [
  // to do
];
