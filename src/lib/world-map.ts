type Position = [longitude: number, latitude: number];
type Geometry =
  | { type: 'GeometryCollection'; geometries: Geometry[] }
  | { type: 'Polygon'; arcs: number[][] }
  | { type: 'MultiPolygon'; arcs: number[][][] };

interface LandTopology {
  arcs: Position[][];
  transform: { scale: Position; translate: Position };
  objects: { land: Geometry };
}

function decodeLand({ arcs, transform, objects }: LandTopology): Position[][] {
  const { scale, translate } = transform;
  const decoded = arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]): Position => {
      x += dx;
      y += dy;
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
  });

  const decodeRing = (ring: number[]) => ring.flatMap((index, part) => {
    const arc = index >= 0 ? decoded[index] : decoded[~index].slice().reverse();
    return part ? arc.slice(1) : arc;
  });

  const outerRings = (geometry: Geometry): Position[][] => {
    switch (geometry.type) {
      case 'GeometryCollection': return geometry.geometries.flatMap(outerRings);
      case 'Polygon': return [decodeRing(geometry.arcs[0])];
      case 'MultiPolygon': return geometry.arcs.map(([ring]) => decodeRing(ring));
    }
  };

  return outerRings(objects.land);
}

let landRequest: Promise<Position[][]> | undefined;

export function loadLandRings() {
  landRequest ??= fetch('/land-110m.json')
    .then(async (response) => {
      if (!response.ok) throw new Error('Could not load the land map');
      return decodeLand(await response.json() as LandTopology);
    })
    .catch((error) => {
      landRequest = undefined;
      throw error;
    });

  return landRequest;
}

export function drawLandRing(ctx: CanvasRenderingContext2D, ring: Position[], stroke = false) {
  const { width, height } = ctx.canvas;
  const points: Position[] = [];
  for (const [longitude, latitude] of ring) {
    let x = ((longitude + 180) / 360) * width;
    const previous = points.at(-1);
    if (previous) x += Math.round((previous[0] - x) / width) * width;
    points.push([x, ((90 - latitude) / 180) * height]);
  }

  const first = points[0];
  const last = points.at(-1);
  if (!last) return;

  // A ring around a pole wraps a full turn and closes along the map edge.
  if (Math.abs(last[0] - first[0]) > width / 2) {
    const pole = first[1] > height / 2 ? height : 0;
    points.push([last[0], pole], [first[0], pole]);
  }

  ctx.beginPath();
  for (const offset of [-width, 0, width]) {
    ctx.moveTo(first[0] + offset, first[1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x + offset, y);
    ctx.closePath();
  }
  ctx.fill();
  if (stroke) ctx.stroke();
}
