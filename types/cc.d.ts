/**
 * 'cc' 模块的最小类型垫片,仅用于 CLI `npx tsc --noEmit` 类型检查。
 *
 * 背景:'cc' 的真实类型声明由 Cocos Creator 编辑器生成(temp/declarations),
 * 仓库内不存在,导致命令行 tsc 报 TS2307。TypeScript 只在模块无法通过
 * 常规解析(编辑器内的 paths 映射)命中时才回退到环境声明,因此本垫片
 * 不会与编辑器生成的真实声明冲突。
 *
 * 注意:步骤 5–9 使用更多 cc API 时按需补充;编辑器接入后可将 tsconfig
 * 改为 extends ./temp/tsconfig.cocos.json 并删除本文件。
 */
declare module 'cc' {
    export const _decorator: {
        ccclass(name?: string): ClassDecorator;
        property(...args: unknown[]): PropertyDecorator & MethodDecorator;
    };

    export class Vec2 {
        constructor(x?: number, y?: number);
        x: number;
        y: number;
    }

    export class Vec3 {
        constructor(x?: number, y?: number, z?: number);
        x: number;
        y: number;
        z: number;
    }

    export class Size {
        constructor(width?: number, height?: number);
        width: number;
        height: number;
    }

    export class Color {
        constructor(r?: number, g?: number, b?: number, a?: number);
        r: number;
        g: number;
        b: number;
        a: number;
        clone(): Color;
        set(r: number, g: number, b: number, a?: number): void;
    }

    export class Layers {
        static Enum: {
            DEFAULT: number;
            UI_2D: number;
            UI_3D: number;
        };
    }

    export class EventTouch {
        /** UI 空间坐标(设计分辨率,左下角原点) */
        getUILocation(out?: Vec2): Vec2;
        propagationStopped: boolean;
    }

    export class Component {
        node: Node;
        enabled: boolean;
        start?(): void;
        onLoad?(): void;
        onEnable?(): void;
        update?(dt: number): void;
        onDestroy?(): void;
    }

    export class Node {
        constructor(name?: string);
        name: string;
        active: boolean;
        layer: number;
        angle: number;
        readonly position: Vec3;
        readonly scale: Vec3;
        parent: Node | null;
        static EventType: {
            TOUCH_START: string;
            TOUCH_MOVE: string;
            TOUCH_END: string;
            TOUCH_CANCEL: string;
        };
        addChild(child: Node): void;
        insertChild(child: Node, index: number): void;
        removeFromParent(): void;
        removeAllChildren(): void;
        destroyAllChildren(): void;
        destroy(): boolean;
        setPosition(x: number | Vec3, y?: number, z?: number): void;
        setScale(x: number | Vec3, y?: number, z?: number): void;
        setSiblingIndex(index: number): void;
        addComponent<T extends Component>(ctor: new () => T): T;
        getComponent<T extends Component>(ctor: new () => T): T | null;
        on(type: string, callback: (event: EventTouch) => void, target?: unknown): void;
        off(type: string, callback?: (event: EventTouch) => void, target?: unknown): void;
    }

    export class UITransform extends Component {
        contentSize: Size;
        anchorPoint: Vec2;
        setContentSize(size: Size | number, height?: number): void;
        setAnchorPoint(point: Vec2 | number, y?: number): void;
    }

    export class Label extends Component {
        string: string;
        fontSize: number;
        lineHeight: number;
        color: Color;
        isBold: boolean;
        horizontalAlign: number;
        verticalAlign: number;
        overflow: number;
        enableWrapText: boolean;
        spacingX: number;
        static HorizontalAlign: { LEFT: number; CENTER: number; RIGHT: number };
        static VerticalAlign: { TOP: number; CENTER: number; BOTTOM: number };
        static Overflow: { NONE: number; CLAMP: number; SHRINK: number; RESIZE_HEIGHT: number };
    }

    export class Graphics extends Component {
        lineWidth: number;
        strokeColor: Color;
        fillColor: Color;
        clear(): void;
        moveTo(x: number, y: number): void;
        lineTo(x: number, y: number): void;
        close(): void;
        stroke(): void;
        fill(): void;
        circle(x: number, y: number, radius: number): void;
        rect(x: number, y: number, w: number, h: number): void;
        roundRect(x: number, y: number, w: number, h: number, r: number): void;
        ellipse(x: number, y: number, rx: number, ry: number): void;
        arc(x: number, y: number, r: number, from: number, to: number, counterclockwise?: boolean): void;
    }

    export class Mask extends Component {
        type: number;
        static Type: { RECT: number; ELLIPSE: number; GRAPHICS_STENCIL: number };
    }

    export class UIOpacity extends Component {
        opacity: number;
    }

    export interface TweenOptions {
        easing?: string;
    }

    export class Tween<T> {
        to(duration: number, props: object, opts?: TweenOptions): this;
        by(duration: number, props: object, opts?: TweenOptions): this;
        delay(duration: number): this;
        call(callback: () => void): this;
        repeat(times: number, embedTween?: Tween<T>): this;
        repeatForever(embedTween?: Tween<T>): this;
        start(): this;
        stop(): this;
    }

    export function tween<T>(target?: T): Tween<T>;

    export const view: {
        getDesignResolutionSize(): Size;
    };

    export const Game: {
        EVENT_HIDE: string;
        EVENT_SHOW: string;
    };

    export const game: {
        on(type: string, callback: () => void, target?: unknown): void;
    };
}
