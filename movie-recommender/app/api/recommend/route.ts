import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const movieIdStr = searchParams.get('id');

  if (!movieIdStr) {
    return NextResponse.json({ error: 'Movie ID is required' }, { status: 400 });
  }

  const movieId = parseInt(movieIdStr, 10);

  try {
    const recPath = path.join(process.cwd(), 'public', 'data', 'recommendations.json');
    const metaPath = path.join(process.cwd(), 'public', 'data', 'movies_meta.json');
    
    const [recData, metaData] = await Promise.all([
      fs.readFile(recPath, 'utf8'),
      fs.readFile(metaPath, 'utf8')
    ]);

    const recommendations = JSON.parse(recData);
    const moviesMeta = JSON.parse(metaData);

    const similarIds = recommendations[movieId];

    if (!similarIds) {
      return NextResponse.json({ error: 'Movie not found or no recommendations' }, { status: 404 });
    }

    // Create a map for fast lookup
    const movieMap = new Map(moviesMeta.map((m: any) => [m.id, m]));

    const similarMovies = similarIds.map((id: number) => movieMap.get(id)).filter(Boolean);

    return NextResponse.json({ recommendations: similarMovies });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to process recommendations' }, { status: 500 });
  }
}
