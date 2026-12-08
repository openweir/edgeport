/**
 * @fileoverview SSH protocol message numbers and named constants (RFC 4253/4252/4254).
 *
 * @author Gregory Mitchell
 * @since 1.0.0
 */
/** SSH message type numbers. */
export declare const Msg: {
    readonly DISCONNECT: 1;
    readonly IGNORE: 2;
    readonly UNIMPLEMENTED: 3;
    readonly DEBUG: 4;
    readonly SERVICE_REQUEST: 5;
    readonly SERVICE_ACCEPT: 6;
    readonly KEXINIT: 20;
    readonly NEWKEYS: 21;
    readonly KEX_ECDH_INIT: 30;
    readonly KEX_ECDH_REPLY: 31;
    readonly USERAUTH_REQUEST: 50;
    readonly USERAUTH_FAILURE: 51;
    readonly USERAUTH_SUCCESS: 52;
    readonly USERAUTH_BANNER: 53;
    readonly USERAUTH_PK_OK: 60;
    readonly USERAUTH_INFO_REQUEST: 60;
    readonly USERAUTH_INFO_RESPONSE: 61;
    readonly GLOBAL_REQUEST: 80;
    readonly REQUEST_SUCCESS: 81;
    readonly REQUEST_FAILURE: 82;
    readonly CHANNEL_OPEN: 90;
    readonly CHANNEL_OPEN_CONFIRMATION: 91;
    readonly CHANNEL_OPEN_FAILURE: 92;
    readonly CHANNEL_WINDOW_ADJUST: 93;
    readonly CHANNEL_DATA: 94;
    readonly CHANNEL_EXTENDED_DATA: 95;
    readonly CHANNEL_EOF: 96;
    readonly CHANNEL_CLOSE: 97;
    readonly CHANNEL_REQUEST: 98;
    readonly CHANNEL_SUCCESS: 99;
    readonly CHANNEL_FAILURE: 100;
};
/** SSH_MSG_CHANNEL_EXTENDED_DATA data type code for stderr. */
export declare const EXTENDED_DATA_STDERR = 1;
/** The opcode that ends an encoded terminal-modes string (RFC 4254 section 8). */
export declare const TTY_OP_END = 0;
/**
 * Terminal-mode opcodes for a `pty-req` (RFC 4254 section 8, plus `IUTF8` from RFC 8160),
 * keyed by the POSIX termios name. Control characters take a character code (`255` disables
 * one), flags take `0` or `1`, and the two speeds take a baud rate.
 *
 * @since 1.2.0
 */
export declare const TerminalMode: {
    /** Interrupt character (sends `SIGINT`). */
    readonly VINTR: 1;
    /** Quit character (sends `SIGQUIT`). */
    readonly VQUIT: 2;
    /** Erases the character left of the cursor. */
    readonly VERASE: 3;
    /** Erases the current input line. */
    readonly VKILL: 4;
    /** End-of-file character. */
    readonly VEOF: 5;
    /** An extra end-of-line character. */
    readonly VEOL: 6;
    /** A second extra end-of-line character. */
    readonly VEOL2: 7;
    /** Resumes paused output (normally Ctrl-Q). */
    readonly VSTART: 8;
    /** Pauses output (normally Ctrl-S). */
    readonly VSTOP: 9;
    /** Suspends the current program (sends `SIGTSTP`). */
    readonly VSUSP: 10;
    /** Delayed suspend character. */
    readonly VDSUSP: 11;
    /** Reprints the current input line. */
    readonly VREPRINT: 12;
    /** Erases the word left of the cursor. */
    readonly VWERASE: 13;
    /** Takes the next character literally. */
    readonly VLNEXT: 14;
    /** Flushes output. */
    readonly VFLUSH: 15;
    /** Switches to a different shell layer. */
    readonly VSWTCH: 16;
    /** Prints a status line. */
    readonly VSTATUS: 17;
    /** Toggles discarding of output. */
    readonly VDISCARD: 18;
    /** Ignores parity errors. */
    readonly IGNPAR: 30;
    /** Marks parity and framing errors. */
    readonly PARMRK: 31;
    /** Checks input parity. */
    readonly INPCK: 32;
    /** Strips the 8th bit of input characters. */
    readonly ISTRIP: 33;
    /** Maps NL to CR on input. */
    readonly INLCR: 34;
    /** Ignores CR on input. */
    readonly IGNCR: 35;
    /** Maps CR to NL on input. */
    readonly ICRNL: 36;
    /** Maps uppercase to lowercase on input. */
    readonly IUCLC: 37;
    /** Enables output flow control. */
    readonly IXON: 38;
    /** Lets any character restart stopped output. */
    readonly IXANY: 39;
    /** Enables input flow control. */
    readonly IXOFF: 40;
    /** Rings the bell when the input queue is full. */
    readonly IMAXBEL: 41;
    /** Input is UTF-8, so erasing removes whole characters (RFC 8160). */
    readonly IUTF8: 42;
    /** Enables the interrupt, quit, and suspend characters. */
    readonly ISIG: 50;
    /** Canonical (line-by-line) input. */
    readonly ICANON: 51;
    /** Uppercase-only terminal: escapes uppercase with a backslash. */
    readonly XCASE: 52;
    /** Echoes input characters. */
    readonly ECHO: 53;
    /** Visually erases characters. */
    readonly ECHOE: 54;
    /** Echoes a newline after the kill character. */
    readonly ECHOK: 55;
    /** Echoes NL even when `ECHO` is off. */
    readonly ECHONL: 56;
    /** Does not flush queues after an interrupt. */
    readonly NOFLSH: 57;
    /** Stops background jobs that write to the terminal. */
    readonly TOSTOP: 58;
    /** Enables implementation-defined input processing. */
    readonly IEXTEN: 59;
    /** Echoes control characters as `^X`. */
    readonly ECHOCTL: 60;
    /** Visually erases the line on kill. */
    readonly ECHOKE: 61;
    /** Retypes pending input. */
    readonly PENDIN: 62;
    /** Enables output processing. */
    readonly OPOST: 70;
    /** Maps lowercase to uppercase on output. */
    readonly OLCUC: 71;
    /** Maps NL to CR-NL on output. */
    readonly ONLCR: 72;
    /** Maps CR to NL on output. */
    readonly OCRNL: 73;
    /** Outputs no CR at column 0. */
    readonly ONOCR: 74;
    /** NL also performs a CR on output. */
    readonly ONLRET: 75;
    /** 7-bit characters. */
    readonly CS7: 90;
    /** 8-bit characters. */
    readonly CS8: 91;
    /** Enables parity. */
    readonly PARENB: 92;
    /** Uses odd parity (even when unset). */
    readonly PARODD: 93;
    /** Input baud rate. */
    readonly TTY_OP_ISPEED: 128;
    /** Output baud rate. */
    readonly TTY_OP_OSPEED: 129;
};
/** Disconnect reason codes (RFC 4253 section 11.1), the ones we surface. */
export declare const Disconnect: {
    readonly HOST_KEY_NOT_VERIFIABLE: 9;
    readonly CONNECTION_LOST: 10;
    readonly BY_APPLICATION: 11;
    readonly AUTH_CANCELLED_BY_USER: 13;
    readonly NO_MORE_AUTH_METHODS_AVAILABLE: 14;
};
/** The local identification string sent during version exchange. */
export declare const CLIENT_IDENTIFICATION = "SSH-2.0-edgeport_1.0";
//# sourceMappingURL=constants.d.ts.map