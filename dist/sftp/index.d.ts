import { type SshConnectOptions, type SshSession } from '../ssh/index.js';
/** SFTP packet types. */
export declare const Pkt: {
    readonly INIT: 1;
    readonly VERSION: 2;
    readonly OPEN: 3;
    readonly CLOSE: 4;
    readonly READ: 5;
    readonly WRITE: 6;
    readonly SETSTAT: 9;
    readonly OPENDIR: 11;
    readonly READDIR: 12;
    readonly REMOVE: 13;
    readonly MKDIR: 14;
    readonly RMDIR: 15;
    readonly REALPATH: 16;
    readonly STAT: 17;
    readonly RENAME: 18;
    readonly STATUS: 101;
    readonly HANDLE: 102;
    readonly DATA: 103;
    readonly NAME: 104;
    readonly ATTRS: 105;
};
/** SFTP open flags. */
export declare const PFlags: {
    READ: number;
    WRITE: number;
    CREAT: number;
    TRUNC: number;
};
/** SFTP status codes. */
export declare const Status: {
    OK: number;
    EOF: number;
    NO_SUCH_FILE: number;
    FAILURE: number;
};
/** SFTP attribute flags. */
export declare const Attr: {
    SIZE: number;
    UIDGID: number;
    PERMISSIONS: number;
    ACMODTIME: number;
};
/** File attributes returned by stat/list. */
export interface SftpAttrs {
    size?: number;
    uid?: number;
    gid?: number;
    permissions?: number;
    atime?: number;
    mtime?: number;
    /** Whether the entry is a directory (derived from the permission bits). */
    isDirectory: boolean;
}
/** A directory entry from {@link SftpSession.list}. */
export interface SftpEntry {
    filename: string;
    longname: string;
    attrs: SftpAttrs;
}
/** Options for writing/streaming a file. */
export interface SftpWriteOptions {
    /** Byte offset to start writing at; when set (> 0) the file is not truncated. */
    offset?: number;
}
/** A stateful SFTP session. */
export interface SftpSession extends AsyncDisposable {
    /** Lists a directory. */
    list(path: string): Promise<SftpEntry[]>;
    /** Stats a path (follows symlinks). */
    stat(path: string): Promise<SftpAttrs>;
    /** Reads an entire file into memory. */
    readFile(path: string): Promise<Uint8Array>;
    /**
     * Writes a file. `data` may be bytes or a string (a string is UTF-8 encoded, so callers do
     * not build a `TextEncoder`). With no `offset` the file is created/truncated; with `offset`
     * the data is written at that byte position without truncating - the basis for resuming an
     * interrupted upload (stat the partial file, then write the remainder at its size).
     */
    writeFile(path: string, data: Uint8Array | string, opts?: SftpWriteOptions): Promise<void>;
    /** Streams a file's contents. */
    createReadStream(path: string): ReadableStream<Uint8Array>;
    /** Streams writes into a file (created/truncated, or appended at `offset` to resume). */
    createWriteStream(path: string, opts?: SftpWriteOptions): WritableStream<Uint8Array>;
    /** Creates a directory. */
    mkdir(path: string): Promise<void>;
    /** Removes a file. */
    remove(path: string): Promise<void>;
    /** Renames a file or directory. */
    rename(from: string, to: string): Promise<void>;
    /** Resolves a path to its canonical absolute form. */
    realpath(path: string): Promise<string>;
    /**
     * Reports whether a path exists by attempting to {@link stat} it: a "no such file" status
     * resolves `false`, success resolves `true`, and any other error propagates.
     */
    exists(path: string): Promise<boolean>;
    /**
     * Creates a directory and every missing parent, like `mkdir -p`. SFTP MKDIR is single-level,
     * so this issues one MKDIR per path segment and tolerates segments that already exist.
     */
    ensureDir(path: string): Promise<void>;
    /** Reads a file and decodes it as UTF-8 text. */
    readText(path: string): Promise<string>;
    /** Encodes text as UTF-8 and writes it to a file. */
    writeText(path: string, content: string, opts?: SftpWriteOptions): Promise<void>;
    /** Reads a file, decodes it as UTF-8, and parses it as JSON. */
    readJson<T = unknown>(path: string): Promise<T>;
    /** Serializes a value as JSON and writes it to a file. */
    writeJson(path: string, value: unknown, opts?: {
        space?: number;
    }): Promise<void>;
    /** Removes an empty directory. */
    rmdir(path: string): Promise<void>;
    /** Recursively removes a directory and all of its contents (non-atomic). */
    removeAll(path: string, opts?: {
        ignoreMissing?: boolean;
    }): Promise<void>;
    /** Removes several files. */
    removeMany(paths: string[], opts?: {
        ignoreMissing?: boolean;
    }): Promise<void>;
    /** Changes a path's permission bits. */
    chmod(path: string, mode: number): Promise<void>;
    /** Closes the SFTP channel (and the session if this opened it). */
    close(): Promise<void>;
}
/**
 * Opens an SFTP session, either over an existing SSH session or by opening its own.
 *
 * @param opts - SSH connection options, or `{ session }` to reuse an open SSH session.
 * @returns A ready {@link SftpSession}.
 * @throws {ConnectionError} If the subsystem cannot be started.
 * @since 1.0.0
 */
export declare function connect(opts: SshConnectOptions | {
    session: SshSession;
}): Promise<SftpSession>;
/**
 * Downloads a single file over a fresh connection.
 *
 * @param opts - SSH connection options plus the `path` to read.
 * @returns The file contents.
 * @since 1.0.0
 */
export declare function getFile(opts: SshConnectOptions & {
    path: string;
}): Promise<Uint8Array>;
/**
 * Uploads a single file over a fresh connection.
 *
 * @param opts - SSH connection options plus the `path` and `data` to write.
 * @since 1.0.0
 */
export declare function putFile(opts: SshConnectOptions & {
    path: string;
    data: Uint8Array | string;
}): Promise<void>;
//# sourceMappingURL=index.d.ts.map