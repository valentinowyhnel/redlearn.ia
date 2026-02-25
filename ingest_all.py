import csv
import asyncio
import json
from datetime import datetime
from ingest_source import ingest_one, compute_hash
import chromadb

# Fichier pour stocker les métadonnées
METADATA_FILE = "sources_meta.json"

def load_meta():
    """Charge les métadonnées existantes."""
    try:
        with open(METADATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except json.JSONDecodeError:
        return {}

def save_meta(meta):
    """Sauvegarde les métadonnées."""
    with open(METADATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(meta, f, indent=2, ensure_ascii=False)

async def should_update_source(url: str, metadata: dict, existing_meta: dict) -> bool:
    """Détermine si une source doit être mise à jour."""
    # Si c'est la première fois, on ingère
    if url not in existing_meta:
        return True
    
    # Pour les flux RSS, toujours mettre à jour (contenu dynamique)
    if metadata.get('type') == 'rss':
        return True
    
    # Pour les autres types, vérifier si on a déjà des métadonnées
    return False  # Pour l'instant, on ne réingère pas les sources existantes

async def main():
    print("🚀 Début de l'ingestion de toutes les sources...")
    start_time = datetime.now()
    
    # Charger les métadonnées existantes
    existing_meta = load_meta()
    print(f"📊 {len(existing_meta)} sources déjà traitées")
    
    # Compteurs
    processed = 0
    errors = 0
    skipped = 0
    
    # Lire le fichier CSV
    with open('sources.csv', newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        total_sources = sum(1 for _ in reader)  # Compter le total
        f.seek(0)  # Revenir au début
        next(reader)  # Sauter l'en-tête
        
        for row in reader:
            url = row['url']
            metadata = {
                "category": row['category'],
                "subcategory": row.get('subcategory', ''),
                "type": row.get('type', ''),
                "reliability": float(row.get('reliability', 0.8)),
                "update_frequency": row.get('update_frequency', 'monthly')
            }
            
            try:
                # Vérifier si on doit mettre à jour cette source
                if await should_update_source(url, metadata, existing_meta):
                    print(f"\n📥 Traitement: {url}")
                    content_hash = await ingest_one(url, metadata)
                    
                    if content_hash:
                        # Mettre à jour les métadonnées
                        existing_meta[url] = {
                            'hash': content_hash,
                            'last_update': datetime.now().isoformat(),
                            'metadata': metadata
                        }
                        processed += 1
                    else:
                        errors += 1
                else:
                    print(f"⏭️  Ignoré (déjà traité): {url}")
                    skipped += 1
                    
            except Exception as e:
                print(f"❌ Erreur sur {url}: {e}")
                errors += 1
    
    # Sauvegarder les métadonnées
    save_meta(existing_meta)
    
    # Résumé
    end_time = datetime.now()
    duration = end_time - start_time
    
    print(f"\n📊 RÉSUMÉ DE L'INGESTION:")
    print(f"⏱️  Durée totale: {duration}")
    print(f"✅ Sources traitées: {processed}")
    print(f"⏭️  Sources ignorées: {skipped}")
    print(f"❌ Erreurs: {errors}")
    print(f"📁 Métadonnées sauvegardées dans: {METADATA_FILE}")
    print(f"💾 Base de données Chroma dans: ./chroma_db")

if __name__ == "__main__":
    asyncio.run(main())
