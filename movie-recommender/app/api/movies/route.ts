import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function GET() {
  try {
    const dataPath = path.join(process.cwd(), 'public', 'data', 'movies_meta.json');
    const data = await fs.readFile(dataPath, 'utf8');
    const movies = JSON.parse(data);
    return NextResponse.json(movies);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load movies data' }, { status: 500 });
  }
}
