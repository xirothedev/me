interface Spring {
  place: number;
  speed: number;
}

/**
 * Named values that follow their goals on critically damped springs: a soft start, no overshoot,
 * and no jolt when the goal changes halfway.
 */
export class Springs<Name extends string> {
  /** True when a value moved since `begin`. */
  moving = false;
  private readonly springs: Record<Name, Spring>;
  private delta = 0;
  private instant = true;

  constructor(places: Record<Name, number>) {
    const entries = Object.entries<number>(places).map(([name, place]) => [
      name,
      { place, speed: 0 },
    ]);
    this.springs = Object.fromEntries(entries) as Record<Name, Spring>;
  }

  get(name: Name): number {
    return this.springs[name].place;
  }

  begin(delta: number, instant: boolean) {
    this.delta = delta;
    this.instant = instant;
    this.moving = false;
  }

  /** Moves one value toward its goal and returns where it is now. */
  follow(name: Name, goal: number, pace = 10): number {
    const spring = this.springs[name];
    const distance = spring.place - goal;
    if (this.instant || (Math.abs(distance) < 4e-4 && Math.abs(spring.speed) < 4e-3)) {
      spring.place = goal;
      spring.speed = 0;
      return goal;
    }
    const change = spring.speed + pace * distance;
    const decay = Math.exp(-pace * this.delta);
    spring.place = goal + (distance + change * this.delta) * decay;
    spring.speed = (spring.speed - pace * change * this.delta) * decay;
    this.moving = true;
    return spring.place;
  }
}
