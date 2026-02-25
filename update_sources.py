import csv
import asyncio
import json
from datetime import datetime, timedelta
from ingest_source import ingest_one, compute_hash, scrape_url
import chromadb

# Fichier pour stocker les derniers hash et dates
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

def should_update(update_frequency: str, last_update: str) -> bool:
    """Détermine si une source doit être mise à jour selon sa fréquence."""
    if not last_update:
        return True
    
    now = datetime.now()
    last = datetime.fromisoformat(last_update)
    
    if update_frequency == 'daily':
        return now - last >= timedelta(days=1)
    elif update_frequency == 'weekly':
        return now - last >= timedelta(days=7)
    elif update_frequency == 'monthly':
        return now - last >= timedelta(days=30)
    else:
        return now - last >= timedelta(days=30)  # Par défaut: mensuel

async def delete_old_content(url: str):
    """Supprime l'ancien contenu d'une URL de la base Chroma."""
    try:
        chroma_client = chromadb.PersistentClient(path="./chroma_db")
        collection = chroma_client.get_collection("cyber_resources")
        
        # Récupérer les IDs des chunks avec cette URL
        results = collection.get(where={"url": url})
        if results['ids']:
            collection.delete(ids=results['ids'])
            print(f"🗑️  Supprimé {len(results['ids'])} anciens chunks pour {url}")
    except Exception as e:
        print(f"❌ Erreur suppression ancien contenu: {e}")

async def update_source(url: str, metadata: dict, last_hash: str, last_update: str):
    """Met à jour une source individuelle."""
    # Vérifier si le délai est écoulé
    freq = metadata.get('update_frequency', 'monthly')
    
    if not should_update(freq, last_update):
        print(f"⏰ Pas encore temps de mettre à jour: {url}")
        return last_hash, last_update
    
    print(f"🔄 Mise à jour de: {url}")
    
    try:
        # Scraper
        new_content = await scrape_url(url)
        if not new_content:
            print(f"❌ Impossible de scraper: {url}")
            return last_hash, last_update
        
        new_hash = compute_hash(new_content)
        
        if new_hash != last_hash:
            print(f"🆕 Contenu modifié, réindexation: {url}")
            
            # Supprimer les anciens documents de cette URL
            await delete_old_content(url)
            
            # Réindexer
            content_hash = await ingest_one(url, metadata)
            if content_hash:
                print(f"✅ Mise à jour réussie pour {url}")
                return content_hash, datetime.now().isoformat()
            else:
                print(f"❌ Échec de la réindexation: {url}")
                return last_hash, last_update
        else:
            print(f"⏺️ Pas de changement pour {url}")
            return last_hash, last_update
            
    except Exception as e:
        print(f"❌ Erreur mise à jour {url}: {e}")
        return last_hash, last_update

async def main():
    """Fonction principale de mise à jour."""
    print("🔄 Début de la mise à jour des sources...")
    start_time = datetime.now()
    
    # Charger les métadonnées existantes
    meta = load_meta()
    print(f"📊 {len(meta)} sources dans la base de métadonnées")
    
    # Compteurs
    updated = 0
    unchanged = 0
    errors = 0
    
    # Lire le fichier CSV
    with open('sources.csv', newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        
        for row in reader:
            url = row['url']
            metadata = {
                k: v for k, v in row.items() if k != 'url'
            }
            
            # Convertir reliability en float
            try:
                metadata['reliability'] = float(metadata.get('reliability', 0.8))
            except ValueError:
                metadata['reliability'] = 0.8
            
            # Récupérer les métadonnées existantes
            last = meta.get(url, {})
            last_hash = last.get('hash', '')
            last_update = last.get('last_update', '')
            
            # Mettre à jour la source
            new_hash, new_date = await update_source(
                url, 
                metadata, 
                last_hash, 
                last_update
            )
            
            # Mettre à jour les métadonnées si changement
            if new_hash != last_hash or new_date != last_update:
                meta[url] = {
                    'hash': new_hash,
                    'last_update': new_date,
                    'metadata': metadata
                }
                updated += 1
            else:
                unchanged += 1
    
    # Sauvegarder les métadonnées
    save_meta(meta)
    
    # Résumé
    end_time = datetime.now()
    duration = end_time - start_time
    
    print(f"\n📊 RÉSUMÉ DE LA MISE À JOUR:")
    print(f"⏱️  Durée totale: {duration}")
    print(f"✅ Sources mises à jour: {updated}")
    print(f"⏺️ Sources inchangées: {unchanged}")
    print(f"📁 Métadonnées sauvegardées dans: {METADATA_FILE}")

if __name__ == "__main__":
    asyncio.run(main())
