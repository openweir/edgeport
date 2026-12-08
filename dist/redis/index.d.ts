import { type RedisArg, type RedisNative, type RedisReply } from './resp.js';
export * from './resp.js';
/**
 * Options for {@link connect}.
 *
 * @since 1.0.6
 */
export interface RedisConnectOptions {
    /** Remote Redis host. */
    hostname: string;
    /** Remote port; defaults to 6379. */
    port?: number;
    /**
     * Transport security:
     * - `'off'` (default): plaintext.
     * - `'implicit'`: TLS from the first byte, for a server with `tls-port` configured.
     *
     * Redis has no in-band upgrade, so there is no `'starttls'` mode.
     */
    tls?: 'off' | 'implicit';
    /** ACL username (Redis 6+); pair with {@link password}. Omit for a `requirepass`-only server. */
    username?: string;
    /** Password for `AUTH`, or for the `HELLO ... AUTH` clause when `protocol: 3`. */
    password?: string;
    /** Database index to `SELECT` after authenticating. */
    db?: number;
    /**
     * RESP protocol version: `2` (default) or `3`.
     *
     * RESP2 works against every Redis version. RESP3 requires Redis 6 or newer and is not
     * negotiated down - an older server fails the connect rather than silently falling back,
     * because the two versions return different reply shapes for the same command.
     */
    protocol?: 2 | 3;
    /** Connection name to register (`HELLO ... SETNAME` or `CLIENT SETNAME`). */
    clientName?: string;
    /** Read deadline in milliseconds for the connect handshake. */
    timeoutMs?: number;
}
/** Options for {@link RedisSession.set}. */
export interface RedisSetOptions {
    /** Expire the key after this many seconds (`EX`). */
    ex?: number;
    /** Expire the key after this many milliseconds (`PX`). */
    px?: number;
    /** Expire the key at this UNIX time in seconds (`EXAT`). */
    exat?: number;
    /** Expire the key at this UNIX time in milliseconds (`PXAT`). */
    pxat?: number;
    /** Retain the key's existing TTL (`KEEPTTL`). */
    keepTtl?: boolean;
    /** Only set the key if it does not already exist (`NX`). */
    nx?: boolean;
    /** Only set the key if it already exists (`XX`). */
    xx?: boolean;
}
/** Options for {@link RedisSession.scan} and {@link RedisSession.scanIterator}. */
export interface RedisScanOptions {
    /** Glob-style pattern to match keys against (`MATCH`). */
    match?: string;
    /** Hint for how many keys to examine per round trip (`COUNT`). */
    count?: number;
    /** Only return keys of this type (`TYPE`), e.g. `'string'` or `'hash'`. */
    type?: string;
}
/** One page of a {@link RedisSession.scan}. */
export interface RedisScanPage {
    /** The cursor to pass to the next call; `'0'` once the scan is complete. */
    cursor: string;
    /** The keys found in this page (may be empty even when the scan is not finished). */
    keys: string[];
}
/** A sorted-set member with its score. */
export interface RedisScoreEntry {
    /** The member. */
    member: string;
    /** Its score. */
    score: number;
}
/** Options for {@link RedisSession.eval} and {@link RedisSession.evalSha}. */
export interface RedisEvalOptions {
    /** Keys the script touches; they become `KEYS[1..n]`. */
    keys?: string[];
    /** Extra arguments; they become `ARGV[1..n]`. */
    args?: RedisArg[];
}
/**
 * A message delivered to a {@link RedisSubscription}.
 *
 * @since 1.0.6
 */
export interface RedisMessage {
    /** The channel the message was published to. */
    channel: string;
    /** The pattern that matched, for a {@link RedisSession.psubscribe} delivery. */
    pattern?: string;
    /** The raw payload bytes. */
    payload: Uint8Array;
    /**
     * Decodes the payload as UTF-8 text.
     *
     * @returns The payload as a string.
     */
    text(): string;
    /**
     * Decodes the payload as UTF-8 then parses it as JSON.
     *
     * @typeParam T - The expected shape of the decoded value.
     * @returns The parsed value.
     * @throws {ProtocolError} If the payload is not valid JSON.
     */
    json<T = unknown>(): T;
}
/**
 * An active subscription that yields {@link RedisMessage}s as they arrive.
 *
 * Iterate it with `for await`; the loop ends when {@link unsubscribe} is called or the connection
 * closes. It is an `AsyncDisposable`, so `await using` unsubscribes automatically.
 *
 * @since 1.0.6
 */
export interface RedisSubscription extends AsyncIterable<RedisMessage>, AsyncDisposable {
    /** The channels (or patterns) this subscription covers. */
    readonly channels: readonly string[];
    /** Whether the entries in {@link channels} are patterns rather than exact channel names. */
    readonly pattern: boolean;
    /**
     * Stops the subscription and ends the iterator.
     *
     * Only the channels no other subscription still holds are unsubscribed on the server.
     *
     * @returns Resolves once the server confirms.
     */
    unsubscribe(): Promise<void>;
}
/**
 * A live Redis connection over a single socket.
 *
 * Obtain one from {@link connect}. A background pump reads replies and routes them, so commands,
 * pipelines, and Pub/Sub deliveries can all be in flight at once. It is an `AsyncDisposable`, so
 * `await using` closes it cleanly.
 *
 * {@link send} runs any command, which is the escape hatch for everything the typed methods below
 * do not cover (streams, cluster commands, module commands, `CONFIG`, ...).
 *
 * @since 1.0.6
 */
export interface RedisSession extends AsyncDisposable {
    /** The RESP version in use on this connection. */
    readonly protocol: 2 | 3;
    /** The server properties from the `HELLO` handshake; only populated when `protocol: 3`. */
    readonly serverInfo: Record<string, RedisNative> | undefined;
    /** How many channels and patterns the connection is currently subscribed to. */
    readonly subscriptionCount: number;
    /**
     * Runs one command and returns its reply.
     *
     * @param args - The command name followed by its arguments.
     * @returns The reply.
     * @throws {AuthError} If the server rejects the command for want of authorization.
     * @throws {ProtocolError} If the server replies with an error.
     * @throws {ConnectionError} If the connection is closed.
     * @example
     * ```typescript
     * const reply = await redis.send('SET', 'greeting', 'hello');
     * reply.text(); // 'OK'
     * ```
     */
    send(...args: RedisArg[]): Promise<RedisReply>;
    /**
     * Runs several commands in one round trip and returns their replies in order.
     *
     * Unlike {@link send}, a command that fails does not throw: its reply carries the message on
     * {@link RedisReply.error} so one failure does not discard the other results. Reading such a
     * reply's value throws, so a failure cannot be mistaken for data.
     *
     * @param commands - The commands to run, in order.
     * @returns One reply per command.
     * @throws {ConnectionError} If the connection is closed.
     */
    pipeline(commands: readonly (readonly RedisArg[])[]): Promise<RedisReply[]>;
    /**
     * Runs several commands atomically in a `MULTI` / `EXEC` transaction.
     *
     * Like {@link pipeline}, a per-command failure surfaces on that reply's
     * {@link RedisReply.error} rather than throwing.
     *
     * @param commands - The commands to queue, in order.
     * @returns One reply per command, as returned by `EXEC`.
     * @throws {ProtocolError} If the server rejects a command at queue time and aborts the
     *   transaction, or if the transaction is discarded.
     * @throws {ConnectionError} If the connection is closed.
     */
    multi(commands: readonly (readonly RedisArg[])[]): Promise<RedisReply[]>;
    /**
     * Gets a key's value as raw bytes.
     *
     * @param key - The key to read.
     * @returns The bytes, or null if the key does not exist.
     */
    get(key: string): Promise<Uint8Array | null>;
    /**
     * Gets a key's value as UTF-8 text.
     *
     * @param key - The key to read.
     * @returns The value, or null if the key does not exist.
     */
    getText(key: string): Promise<string | null>;
    /**
     * Sets a key, optionally with an expiry or an existence condition.
     *
     * @param key - The key to write.
     * @param value - The value (a string is UTF-8 encoded).
     * @param opts - Expiry and `NX` / `XX` options.
     * @returns True if the key was set; false when `nx` or `xx` prevented it.
     */
    set(key: string, value: RedisArg, opts?: RedisSetOptions): Promise<boolean>;
    /**
     * Deletes keys.
     *
     * @param keys - The keys to delete.
     * @returns How many keys were removed.
     */
    del(...keys: string[]): Promise<number>;
    /**
     * Counts how many of the given keys exist.
     *
     * @param keys - The keys to test.
     * @returns The number that exist (counting duplicates separately, as Redis does).
     */
    exists(...keys: string[]): Promise<number>;
    /**
     * Gets several keys at once.
     *
     * @param keys - The keys to read.
     * @returns One entry per key, null where the key does not exist.
     */
    mget(keys: readonly string[]): Promise<(string | null)[]>;
    /**
     * Sets several keys at once.
     *
     * @param entries - Key-to-value pairs to write.
     * @returns Resolves once the server confirms.
     */
    mset(entries: Record<string, RedisArg>): Promise<void>;
    /**
     * Increments a key by one.
     *
     * @param key - The key to increment.
     * @returns The value after the increment.
     */
    incr(key: string): Promise<number>;
    /**
     * Increments a key by an integer amount.
     *
     * @param key - The key to increment.
     * @param by - The amount to add (may be negative).
     * @returns The value after the increment.
     */
    incrBy(key: string, by: number): Promise<number>;
    /**
     * Decrements a key by one.
     *
     * @param key - The key to decrement.
     * @returns The value after the decrement.
     */
    decr(key: string): Promise<number>;
    /**
     * Sets a key's time to live.
     *
     * @param key - The key to expire.
     * @param seconds - Seconds until expiry.
     * @returns True if the timeout was set, false if the key does not exist.
     */
    expire(key: string, seconds: number): Promise<boolean>;
    /**
     * Reads a key's remaining time to live.
     *
     * @param key - The key to inspect.
     * @returns Seconds remaining, `-1` if the key has no expiry, `-2` if it does not exist.
     */
    ttl(key: string): Promise<number>;
    /**
     * Lists every key matching a pattern.
     *
     * `KEYS` walks the whole keyspace, which blocks the server on a large database; prefer
     * {@link scanIterator} outside of small datasets and one-off tooling.
     *
     * @param pattern - A glob-style pattern, e.g. `'session:*'`.
     * @returns The matching keys.
     */
    keys(pattern: string): Promise<string[]>;
    /**
     * Reads one page of the keyspace.
     *
     * @param opts - Cursor and filter options; omit `cursor` to start a new scan.
     * @returns The page's keys and the cursor for the next call.
     */
    scan(opts?: RedisScanOptions & {
        cursor?: string;
    }): Promise<RedisScanPage>;
    /**
     * Walks the whole keyspace one page at a time, yielding each key.
     *
     * @param opts - Filter options passed to each underlying `SCAN`.
     * @returns An async iterable of keys.
     * @example
     * ```typescript
     * for await (const key of redis.scanIterator({ match: 'session:*' })) {
     * 	await redis.del(key);
     * }
     * ```
     */
    scanIterator(opts?: RedisScanOptions): AsyncIterableIterator<string>;
    /**
     * Gets a hash field as raw bytes.
     *
     * @param key - The hash key.
     * @param field - The field to read.
     * @returns The bytes, or null if the field or key does not exist.
     */
    hget(key: string, field: string): Promise<Uint8Array | null>;
    /**
     * Gets a hash field as UTF-8 text.
     *
     * @param key - The hash key.
     * @param field - The field to read.
     * @returns The value, or null if the field or key does not exist.
     */
    hgetText(key: string, field: string): Promise<string | null>;
    /**
     * Sets one or more hash fields.
     *
     * @param key - The hash key.
     * @param entries - Field-to-value pairs to write.
     * @returns How many fields were newly added.
     */
    hset(key: string, entries: Record<string, RedisArg>): Promise<number>;
    /**
     * Deletes hash fields.
     *
     * @param key - The hash key.
     * @param fields - The fields to remove.
     * @returns How many fields were removed.
     */
    hdel(key: string, ...fields: string[]): Promise<number>;
    /**
     * Reads a whole hash.
     *
     * Normalizes the RESP2 flat array and the RESP3 map into the same object.
     *
     * @param key - The hash key.
     * @returns The fields as a string-to-string object; empty if the key does not exist.
     */
    hgetall(key: string): Promise<Record<string, string>>;
    /**
     * Prepends values to a list.
     *
     * @param key - The list key.
     * @param values - The values to prepend.
     * @returns The list's length afterwards.
     */
    lpush(key: string, ...values: RedisArg[]): Promise<number>;
    /**
     * Appends values to a list.
     *
     * @param key - The list key.
     * @param values - The values to append.
     * @returns The list's length afterwards.
     */
    rpush(key: string, ...values: RedisArg[]): Promise<number>;
    /**
     * Removes and returns the first element of a list.
     *
     * @param key - The list key.
     * @returns The element as text, or null if the list is empty.
     */
    lpop(key: string): Promise<string | null>;
    /**
     * Removes and returns the last element of a list.
     *
     * @param key - The list key.
     * @returns The element as text, or null if the list is empty.
     */
    rpop(key: string): Promise<string | null>;
    /**
     * Reads a range of a list.
     *
     * @param key - The list key.
     * @param start - First index (0-based; negative counts from the end).
     * @param stop - Last index, inclusive (`-1` for the final element).
     * @returns The elements as text.
     */
    lrange(key: string, start: number, stop: number): Promise<string[]>;
    /**
     * Reads a list's length.
     *
     * @param key - The list key.
     * @returns The number of elements; 0 if the key does not exist.
     */
    llen(key: string): Promise<number>;
    /**
     * Adds members to a set.
     *
     * @param key - The set key.
     * @param members - The members to add.
     * @returns How many members were newly added.
     */
    sadd(key: string, ...members: RedisArg[]): Promise<number>;
    /**
     * Removes members from a set.
     *
     * @param key - The set key.
     * @param members - The members to remove.
     * @returns How many members were removed.
     */
    srem(key: string, ...members: RedisArg[]): Promise<number>;
    /**
     * Reads every member of a set.
     *
     * @param key - The set key.
     * @returns The members as text; empty if the key does not exist.
     */
    smembers(key: string): Promise<string[]>;
    /**
     * Tests set membership.
     *
     * @param key - The set key.
     * @param member - The member to test.
     * @returns True if the member is in the set.
     */
    sismember(key: string, member: RedisArg): Promise<boolean>;
    /**
     * Adds scored members to a sorted set.
     *
     * @param key - The sorted-set key.
     * @param entries - Member-to-score pairs.
     * @returns How many members were newly added.
     */
    zadd(key: string, entries: Record<string, number>): Promise<number>;
    /**
     * Removes members from a sorted set.
     *
     * @param key - The sorted-set key.
     * @param members - The members to remove.
     * @returns How many members were removed.
     */
    zrem(key: string, ...members: RedisArg[]): Promise<number>;
    /**
     * Reads a range of a sorted set by rank.
     *
     * @param key - The sorted-set key.
     * @param start - First rank (0-based; negative counts from the end).
     * @param stop - Last rank, inclusive (`-1` for the last member).
     * @param opts - Pass `rev` to order from highest score to lowest.
     * @returns The members as text, in score order.
     */
    zrange(key: string, start: number, stop: number, opts?: {
        rev?: boolean;
    }): Promise<string[]>;
    /**
     * Reads a range of a sorted set by rank, with each member's score.
     *
     * Normalizes the RESP2 flat array and the RESP3 member-score pairs into the same shape.
     *
     * @param key - The sorted-set key.
     * @param start - First rank (0-based; negative counts from the end).
     * @param stop - Last rank, inclusive (`-1` for the last member).
     * @param opts - Pass `rev` to order from highest score to lowest.
     * @returns The members with their scores, in score order.
     */
    zrangeWithScores(key: string, start: number, stop: number, opts?: {
        rev?: boolean;
    }): Promise<RedisScoreEntry[]>;
    /**
     * Runs a Lua script on the server.
     *
     * @param script - The script source.
     * @param opts - The script's `KEYS` and `ARGV`.
     * @returns The script's reply.
     * @throws {ProtocolError} If the script raises an error.
     */
    eval(script: string, opts?: RedisEvalOptions): Promise<RedisReply>;
    /**
     * Runs a Lua script the server has already cached, by its SHA1.
     *
     * @param sha - The script's SHA1, as returned by `SCRIPT LOAD`.
     * @param opts - The script's `KEYS` and `ARGV`.
     * @returns The script's reply.
     * @throws {ProtocolError} If the script is not cached (`NOSCRIPT`) or raises an error.
     */
    evalSha(sha: string, opts?: RedisEvalOptions): Promise<RedisReply>;
    /**
     * Publishes a message to a channel.
     *
     * @param channel - The channel to publish to.
     * @param message - The payload (a string is UTF-8 encoded).
     * @returns How many subscribers received it.
     */
    publish(channel: string, message: RedisArg): Promise<number>;
    /**
     * Publishes a value as JSON to a channel.
     *
     * @param channel - The channel to publish to.
     * @param value - The value to serialize and publish.
     * @returns How many subscribers received it.
     */
    publishJson(channel: string, value: unknown): Promise<number>;
    /**
     * Subscribes to one or more channels.
     *
     * Resolves once the server has confirmed every channel, so a publish issued afterwards is
     * guaranteed to be delivered. On a `protocol: 2` connection this puts the socket into
     * subscriber mode, where Redis rejects ordinary commands until every subscription is
     * released; `protocol: 3` has no such restriction.
     *
     * @param channels - The channels to subscribe to.
     * @returns The subscription.
     * @throws {ProtocolError} If no channels are given.
     */
    subscribe(...channels: string[]): Promise<RedisSubscription>;
    /**
     * Subscribes to one or more glob-style channel patterns.
     *
     * @param patterns - The patterns to subscribe to, e.g. `'news.*'`.
     * @returns The subscription; each delivery carries the matched `pattern`.
     * @throws {ProtocolError} If no patterns are given.
     */
    psubscribe(...patterns: string[]): Promise<RedisSubscription>;
    /**
     * Pings the server.
     *
     * @param message - Optional payload the server echoes back.
     * @returns `'PONG'`, or the echoed message.
     */
    ping(message?: string): Promise<string>;
    /**
     * Switches the connection to another database index.
     *
     * @param db - The database index.
     * @returns Resolves once the server confirms.
     */
    select(db: number): Promise<void>;
    /**
     * Reads the server's `INFO` report, parsed into fields.
     *
     * @param section - Optional section to limit the report to, e.g. `'memory'`.
     * @returns The report's `key:value` lines as an object (section headers are dropped).
     */
    info(section?: string): Promise<Record<string, string>>;
    /**
     * Closes the connection and ends every subscription.
     *
     * @returns Resolves once the socket is closed.
     */
    close(): Promise<void>;
}
/**
 * Connects to a Redis server, authenticates, and returns a live session.
 *
 * Dials the core transport, runs the handshake for the requested protocol version (`HELLO 3` for
 * `protocol: 3`, otherwise `AUTH`), optionally selects a database, then starts the background
 * pump that routes replies and Pub/Sub deliveries.
 *
 * @param opts - Connection and credential options.
 * @returns The live session.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server cannot speak the requested protocol version.
 * @throws {TimeoutError} If the handshake exceeds the deadline.
 * @since 1.0.6
 * @example
 * ```typescript
 * import { connect } from 'edgeport/redis';
 *
 * await using redis = await connect({ hostname: 'redis.example.com', password: env.REDIS_PASSWORD });
 * await redis.set('visits', 0);
 * const visits = await redis.incr('visits');
 * const greeting = await redis.getText('greeting');
 * ```
 */
export declare function connect(opts: RedisConnectOptions): Promise<RedisSession>;
/** Options for the {@link command} one-shot. */
export interface RedisCommandOptions extends RedisConnectOptions {
    /** The command name followed by its arguments. */
    args: RedisArg[];
}
/**
 * Connects, runs a single command, and closes.
 *
 * The one-shot for a Worker that touches Redis once per request. Use {@link connect} when several
 * commands share a connection.
 *
 * @param opts - Connection options plus the command to run.
 * @returns The command's reply.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server replies with an error.
 * @since 1.0.6
 * @example
 * ```typescript
 * import { command } from 'edgeport/redis';
 *
 * const reply = await command({
 * 	hostname: 'redis.example.com',
 * 	password: env.REDIS_PASSWORD,
 * 	args: ['GET', 'feature:flags']
 * });
 * const flags = reply.isNull ? {} : reply.json<Record<string, boolean>>();
 * ```
 */
export declare function command(opts: RedisCommandOptions): Promise<RedisReply>;
/** Options for the {@link publish} one-shot. */
export interface RedisPublishOptions extends RedisConnectOptions {
    /** The channel to publish to. */
    channel: string;
    /** The payload (a string is UTF-8 encoded). */
    message: RedisArg;
}
/**
 * Connects, publishes one message to a channel, and closes.
 *
 * @param opts - Connection options plus the channel and payload.
 * @returns How many subscribers received the message.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @since 1.0.6
 * @example
 * ```typescript
 * import { publish } from 'edgeport/redis';
 *
 * await publish({
 * 	hostname: 'redis.example.com',
 * 	channel: 'deploys',
 * 	message: JSON.stringify({ sha: '9f2c1ab', env: 'production' })
 * });
 * ```
 */
export declare function publish(opts: RedisPublishOptions): Promise<number>;
//# sourceMappingURL=index.d.ts.map