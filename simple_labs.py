"""Labs prédéfinis simples pour éviter les problèmes d'initialisation"""

PREDEFINED_LABS = [
    {
        "id": "lab-1",
        "title": "Injection SQL Basique",
        "description": "Apprendre à identifier et exploiter les vulnérabilités d'injection SQL",
        "category": "web_security",
        "difficulty": "beginner",
        "estimated_time": 45,
        "learning_objectives": [
            "Comprendre ce qu'est une injection SQL",
            "Identifier les points d'entrée vulnérables",
            "Exploiter une injection SQL basique"
        ],
        "prerequisites": [
            "Notions de base en SQL",
            "Compréhension des formulaires web"
        ],
        "tools_required": [
            "Navigateur web",
            "Burp Suite Community"
        ],
        "steps": [
            {
                "step": 1,
                "description": "Analyser le formulaire de connexion",
                "commands": ["# Observer les paramètres POST"],
                "expected_output": "Identification des champs username/password"
            },
            {
                "step": 2,
                "description": "Tester une injection basique",
                "commands": ["admin' OR '1'='1"],
                "expected_output": "Connexion réussie avec injection"
            },
            {
                "step": 3,
                "description": "Extraire des données",
                "commands": ["admin' UNION SELECT 1,username,password FROM users--"],
                "expected_output": "Liste des utilisateurs extraits"
            }
        ],
        "hints": [
            "Essayez de modifier la requête SQL avec des guillemets",
            "Utilisez l'opérateur OR pour contourner l'authentification",
            "Pensez à commenter le reste de la requête avec --"
        ],
        "solution": "L'injection ' OR '1'='1 transforme la requête en toujours vraie, permettant de contourner l'authentification. Pour extraire des données, utilisez UNION SELECT avec les bonnes colonnes.",
        "references": [
            "https://owasp.org/www-community/attacks/SQL_Injection",
            "https://portswigger.net/web-security/sql-injection"
        ]
    },
    {
        "id": "lab-2",
        "title": "Analyse de Paquets Réseau",
        "description": "Utiliser Wireshark pour analyser le trafic réseau et identifier les communications suspectes",
        "category": "network_security",
        "difficulty": "intermediate",
        "estimated_time": 60,
        "learning_objectives": [
            "Maîtriser Wireshark",
            "Identifier différents protocoles",
            "Détecter les anomalies réseau"
        ],
        "prerequisites": [
            "Notions de base en réseaux",
            "TCP/IP"
        ],
        "tools_required": [
            "Wireshark",
            "Machine virtuelle"
        ],
        "steps": [
            {
                "step": 1,
                "description": "Capturer le trafic réseau",
                "commands": ["# Démarrer Wireshark et sélectionner l'interface"],
                "expected_output": "Capture des paquets en temps réel"
            },
            {
                "step": 2,
                "description": "Filtrer le trafic HTTP",
                "commands": ["http.filter in Wireshark"],
                "expected_output": "Affichage des requêtes HTTP uniquement"
            },
            {
                "step": 3,
                "description": "Analyser les paquets suspects",
                "commands": ["# Rechercher des patterns inhabituels"],
                "expected_output": "Identification de communications anormales"
            }
        ],
        "hints": [
            "Utilisez des filtres pour isoler le trafic intéressant",
            "Regardez les flags TCP pour détecter les anomalies",
            "Analysez les payloads des requêtes POST"
        ],
        "solution": "L'analyse révèle des communications vers des IP suspectes avec des payloads encodés. Les filtres Wireshark permettent d'isoler et d'analyser ces communications.",
        "references": [
            "https://www.wireshark.org/docs/",
            "https://www.wireshark.org/docs/wsug_html_chunked/ChapterWork.html"
        ]
    },
    {
        "id": "lab-3",
        "title": "Scan de Vulnérabilités Web",
        "description": "Utiliser Nikto pour scanner les vulnérabilités d'un serveur web",
        "category": "web_security",
        "difficulty": "intermediate",
        "estimated_time": 30,
        "learning_objectives": [
            "Utiliser Nikto pour les scans web",
            "Interpréter les résultats de scan",
            "Prioriser les vulnérabilités"
        ],
        "prerequisites": [
            "Notions de base en sécurité web",
            "Ligne de commande Linux/WSL"
        ],
        "tools_required": [
            "Nikto",
            "Serveur web de test"
        ],
        "steps": [
            {
                "step": 1,
                "description": "Installer Nikto",
                "commands": ["sudo apt-get install nikto"],
                "expected_output": "Installation réussie de Nikto"
            },
            {
                "step": 2,
                "description": "Scanner un site web",
                "commands": ["nikto -h http://testphp.vulnweb.com"],
                "expected_output": "Début du scan avec affichage des vulnérabilités"
            },
            {
                "step": 3,
                "description": "Analyser les résultats",
                "commands": ["# Examiner les vulnérabilités trouvées"],
                "expected_output": "Liste des vulnérabilités avec niveaux de criticité"
            }
        ],
        "hints": [
            "Utilisez l'option -Tuning pour personnaliser le scan",
            "Sauvegardez les résultats avec -o output.xml",
            "Vérifiez les faux positifs manuellement"
        ],
        "solution": "Nikto identifie plusieurs vulnérabilités : serveurs obsolètes, headers manquants, fichiers sensibles exposés. Priorisez selon la criticité.",
        "references": [
            "https://github.com/sullo/nikto",
            "https://cirt.net/Nikto2"
        ]
    },
    {
        "id": "lab-4",
        "title": "Forensique de Fichiers",
        "description": "Analyser un fichier suspect pour extraire des métadonnées et des informations cachées",
        "category": "forensics",
        "difficulty": "advanced",
        "estimated_time": 90,
        "learning_objectives": [
            "Extraire les métadonnées EXIF",
            "Analyser les chaînes de caractères",
            "Identifier les fichiers cachés"
        ],
        "prerequisites": [
            "Notions de base en forensique",
            "Ligne de commande"
        ],
        "tools_required": [
            "ExifTool",
            "Strings",
            "Binwalk",
            "Fichier suspect"
        ],
        "steps": [
            {
                "step": 1,
                "description": "Analyser les métadonnées",
                "commands": ["exiftool suspect.jpg"],
                "expected_output": "Affichage des métadonnées EXIF complètes"
            },
            {
                "step": 2,
                "description": "Extraire les chaînes de caractères",
                "commands": ["strings suspect.jpg | grep -i password"],
                "expected_output": "Recherche de mots de passe dans le fichier"
            },
            {
                "step": 3,
                "description": "Analyser avec Binwalk",
                "commands": ["binwalk suspect.jpg"],
                "expected_output": "Identification de fichiers embarqués"
            }
        ],
        "hints": [
            "Vérifiez les métadonnées GPS pour la localisation",
            "Cherchez des URLs et adresses email dans les strings",
            "Utilisez dd pour extraire les fichiers embarqués"
        ],
        "solution": "L'analyse révèle des métadonnées GPS, un email caché dans les strings, et un fichier ZIP embarqué contenant des informations sensibles.",
        "references": [
            "https://exiftool.org/",
            "https://github.com/ReFirmLabs/binwalk"
        ]
    },
    {
        "id": "lab-5",
        "title": "Configuration Sécurisée SSH",
        "description": "Sécuriser un serveur SSH contre les attaques par force brute",
        "category": "system_security",
        "difficulty": "beginner",
        "estimated_time": 40,
        "learning_objectives": [
            "Configurer l'authentification par clé",
            "Désactiver l'authentification par mot de passe",
            "Utiliser fail2ban"
        ],
        "prerequisites": [
            "Accès root à un serveur Linux",
            "Notions SSH"
        ],
        "tools_required": [
            "Serveur Linux",
            "Client SSH",
            "fail2ban"
        ],
        "steps": [
            {
                "step": 1,
                "description": "Générer une paire de clés SSH",
                "commands": ["ssh-keygen -t rsa -b 4096"],
                "expected_output": "Génération de id_rsa et id_rsa.pub"
            },
            {
                "step": 2,
                "description": "Configurer l'authentification par clé",
                "commands": ["cp ~/.ssh/id_rsa.pub ~/.ssh/authorized_keys"],
                "expected_output": "Configuration de l'auth par clé"
            },
            {
                "step": 3,
                "description": "Sécuriser sshd_config",
                "commands": [
                    "PasswordAuthentication no",
                    "PubkeyAuthentication yes",
                    "PermitRootLogin no"
                ],
                "expected_output": "Configuration SSH sécurisée"
            }
        ],
        "hints": [
            "Testez la configuration avant de fermer la session",
            "Gardez une copie de sauvegarde du fichier original",
            "Utilisez ssh -v pour le debug en cas de problème"
        ],
        "solution": "La configuration désactive l'authentification par mot de passe et n'autorise que les clés SSH. fail2ban bloque les IP après 3 tentatives échouées.",
        "references": [
            "https://www.ssh.com/ssh/config/",
            "https://www.fail2ban.org/wiki/index.php/Main_Page"
        ]
    }
]

def get_all_labs():
    """Retourne tous les labs prédéfinis"""
    return PREDEFINED_LABS

def get_lab_by_id(lab_id):
    """Retourne un lab spécifique par ID"""
    for lab in PREDEFINED_LABS:
        if lab["id"] == lab_id:
            return lab
    return None

def get_labs_by_category(category):
    """Filtre les labs par catégorie"""
    return [lab for lab in PREDEFINED_LABS if lab["category"] == category]

def get_labs_by_difficulty(difficulty):
    """Filtre les labs par difficulté"""
    return [lab for lab in PREDEFINED_LABS if lab["difficulty"] == difficulty]
