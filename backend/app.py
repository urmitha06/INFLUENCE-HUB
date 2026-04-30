import sqlite3
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import json
import random
import requests
import threading
import time
from datetime import datetime, timedelta
from collections import defaultdict
app = Flask(__name__)
CORS(app)
@app.route("/")
def home():
    return render_template("index.html")

@app.route("/login-page")
def login_page():
    return render_template("login.html")

@app.route("/register-page")
def register_page():
    return render_template("register.html")

@app.route("/contact")
def contact_page():
    return render_template("contact.html")

@app.route("/dashboard")
def dashboard_page():
    return render_template("dashboard.html")

DB_FILE = "database.db"
def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn
def init_db():
    conn = get_db_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            email TEXT PRIMARY KEY,
            password TEXT NOT NULL,
            name TEXT,
            trustScore INTEGER DEFAULT 50
        )
    """)
    alter_queries = [
        "ALTER TABLE users ADD COLUMN firstName TEXT",
        "ALTER TABLE users ADD COLUMN lastName TEXT",
        "ALTER TABLE users ADD COLUMN dob TEXT",
        "ALTER TABLE users ADD COLUMN age INTEGER",
        "ALTER TABLE users ADD COLUMN gender TEXT",
        "ALTER TABLE users ADD COLUMN phone TEXT",
        "ALTER TABLE users ADD COLUMN city TEXT",
        "ALTER TABLE users ADD COLUMN state TEXT",
        "ALTER TABLE users ADD COLUMN country TEXT",
        "ALTER TABLE users ADD COLUMN profession TEXT",
        "ALTER TABLE users ADD COLUMN bio TEXT",
        "ALTER TABLE social_accounts ADD COLUMN identifier TEXT"
    ]
    for query in alter_queries:
        try:
            conn.execute(query)
        except Exception:
            pass
    conn.execute("""
        CREATE TABLE IF NOT EXISTS packages (
            id TEXT PRIMARY KEY,
            userEmail TEXT NOT NULL,
            brandName TEXT NOT NULL,
            packageType TEXT,
            platform TEXT,
            campaignName TEXT,
            startDate TEXT,
            endDate TEXT,
            totalValue REAL,
            status TEXT,
            paymentStatus TEXT,
            notes TEXT,
            deliverables JSON,
            updatedAt TEXT,
            FOREIGN KEY (userEmail) REFERENCES users (email)
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS revenue (
            id TEXT PRIMARY KEY,
            userEmail TEXT NOT NULL,
            sourceName TEXT NOT NULL,
            category TEXT,
            platform TEXT,
            amount REAL,
            status TEXT,
            startDate TEXT,
            endDate TEXT,
            notes TEXT,
            updatedAt TEXT
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS social_accounts (
            id TEXT PRIMARY KEY,
            userEmail TEXT NOT NULL,
            platform TEXT NOT NULL,
            apiKey TEXT,
            identifier TEXT,
            username TEXT,
            displayName TEXT,
            followers INTEGER DEFAULT 0,
            posts INTEGER DEFAULT 0,
            engagementRate REAL DEFAULT 0,
            avgViews INTEGER DEFAULT 0,
            growth INTEGER DEFAULT 0,
            verified INTEGER DEFAULT 0,
            lastUpdated TEXT,
            FOREIGN KEY (userEmail) REFERENCES users (email)
        )
    """)

    conn.commit()
    conn.close()


def ensure_demo_user():
    conn = get_db_connection()

    demo_email = "demo@influencehub.com"
    demo_password = "neha123"
    demo_name = "Neha Verma"

    existing = conn.execute(
        "SELECT email FROM users WHERE email = ?",
        (demo_email,)
    ).fetchone()

    if not existing:
        conn.execute("""
            INSERT INTO users (email, password, name, trustScore)
            VALUES (?, ?, ?, ?)
        """, (demo_email, demo_password, demo_name, 85))
        conn.commit()

    conn.close()


init_db()
ensure_demo_user()


@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()

    firstName = data.get("firstName", "").strip()
    lastName = data.get("lastName", "").strip()
    name = data.get("name", "").strip()
    dob = data.get("dob", "")
    age = data.get("age")
    gender = data.get("gender", "")
    email = data.get("email", "").strip()
    phone = data.get("phone", "").strip()
    city = data.get("city", "").strip()
    state = data.get("state", "").strip()
    country = data.get("country", "").strip()
    profession = data.get("profession", "").strip()
    bio = data.get("bio", "").strip()
    password = data.get("password", "")

    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    cursor.execute("SELECT email FROM users WHERE email = ?", (email,))
    existing_user = cursor.fetchone()

    if existing_user:
        conn.close()
        return jsonify({"status": "error", "message": "Email already registered"})

    cursor.execute("""
        INSERT INTO users (
            email, password, name, firstName, lastName, dob, age, gender,
            phone, city, state, country, profession, bio
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        email, password, name, firstName, lastName, dob, age, gender,
        phone, city, state, country, profession, bio
    ))

    conn.commit()
    conn.close()

    return jsonify({"status": "success", "message": "Registered successfully"})


@app.route("/api/user-profile", methods=["GET"])
def get_user_profile():
    email = request.args.get("email")

    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT email, name, firstName, lastName, dob, age, gender,
               phone, city, state, country, profession, bio, trustScore
        FROM users
        WHERE email = ?
    """, (email,))
    user = cursor.fetchone()
    conn.close()

    if user:
        return jsonify(dict(user))
    return jsonify({"message": "User not found"}), 404


@app.route("/api/update-profile", methods=["POST"])
def update_profile():
    data = request.get_json()

    email = data.get("email")
    firstName = data.get("firstName", "").strip()
    lastName = data.get("lastName", "").strip()
    dob = data.get("dob", "")
    age = data.get("age")
    gender = data.get("gender", "")
    phone = data.get("phone", "").strip()
    city = data.get("city", "").strip()
    state = data.get("state", "").strip()
    country = data.get("country", "").strip()
    profession = data.get("profession", "").strip()
    bio = data.get("bio", "").strip()
    name = f"{firstName} {lastName}".strip()

    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE users
        SET name = ?, firstName = ?, lastName = ?, dob = ?, age = ?, gender = ?,
            phone = ?, city = ?, state = ?, country = ?, profession = ?, bio = ?
        WHERE email = ?
    """, (
        name, firstName, lastName, dob, age, gender,
        phone, city, state, country, profession, bio, email
    ))

    conn.commit()
    conn.close()

    return jsonify({"status": "success", "message": "Profile updated successfully"})


@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    conn = get_db_connection()
    user = conn.execute(
        "SELECT * FROM users WHERE email = ? AND password = ?",
        (data["email"], data["password"])
    ).fetchone()
    conn.close()

    if user:
        return jsonify({"status": "success", "user": dict(user)}), 200
    return jsonify({"status": "error", "message": "Invalid credentials"}), 401


@app.route("/api/packages", methods=["GET"])
def get_packages():
    email = request.args.get("email")
    conn = get_db_connection()
    packages = conn.execute(
        "SELECT * FROM packages WHERE userEmail = ?",
        (email,)
    ).fetchall()
    conn.close()

    results = []
    for p in packages:
        p_dict = dict(p)
        p_dict["deliverables"] = json.loads(p_dict["deliverables"]) if p_dict["deliverables"] else []
        results.append(p_dict)

    return jsonify(results), 200


@app.route("/api/packages", methods=["POST"])
def save_package():
    data = request.json
    conn = get_db_connection()

    try:
        conn.execute("""
            INSERT OR REPLACE INTO packages
            (id, userEmail, brandName, packageType, platform, campaignName,
             startDate, endDate, totalValue, status, paymentStatus, notes, deliverables, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data.get("id"), data.get("userEmail"), data.get("brandName"),
            data.get("packageType"), data.get("platform"), data.get("campaignName"),
            data.get("startDate"), data.get("endDate"), data.get("totalValue"),
            data.get("status"), data.get("paymentStatus"), data.get("notes"),
            json.dumps(data.get("deliverables")), data.get("updatedAt")
        ))
        conn.commit()
        return jsonify({"status": "success"}), 201
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        conn.close()

@app.route("/api/packages/<package_id>", methods=["DELETE"])
def delete_package(package_id):
    conn = get_db_connection()

    try:
        conn.execute("DELETE FROM packages WHERE id = ?", (package_id,))
        conn.commit()
        return jsonify({"status": "success", "message": "Package deleted successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        conn.close()

@app.route("/api/revenue", methods=["GET"])
def get_revenue():
    email = request.args.get("email")
    conn = get_db_connection()
    revenue = conn.execute(
        "SELECT * FROM revenue WHERE userEmail = ?",
        (email,)
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in revenue]), 200


@app.route("/api/revenue", methods=["POST"])
def save_revenue():
    data = request.json
    conn = get_db_connection()

    try:
        conn.execute("""
            INSERT OR REPLACE INTO revenue
            (id, userEmail, sourceName, category, platform, amount, status, startDate, endDate, notes, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data.get("id"),
            data.get("userEmail"),
            data.get("sourceName"),
            data.get("category"),
            data.get("platform"),
            data.get("amount"),
            data.get("status"),
            data.get("startDate"),
            data.get("endDate"),
            data.get("notes"),
            data.get("updatedAt")
        ))
        conn.commit()
        return jsonify({"status": "success"}), 201
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        conn.close()


@app.route("/api/revenue/<id>", methods=["DELETE"])
def delete_revenue(id):
    conn = get_db_connection()
    conn.execute("DELETE FROM revenue WHERE id = ?", (id,))
    conn.commit()
    conn.close()
    return jsonify({"status": "success"}), 200


@app.route("/api/revenue-trends", methods=["GET"])
def revenue_trends():
    email = request.args.get("email")
    period = request.args.get("period")

    conn = get_db_connection()
    rows = conn.execute(
        "SELECT amount, startDate FROM revenue WHERE userEmail = ?",
        (email,)
    ).fetchall()
    conn.close()

    data = defaultdict(float)
    today = datetime.today()

    if period == "week":
        labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    elif period == "month":
        labels = ["W1", "W2", "W3", "W4", "W5"]
    elif period == "6months":
        labels = []
        for i in range(5, -1, -1):
            month_num = (today.month - i - 1) % 12 + 1
            year = today.year + ((today.month - i - 1) // 12)
            month_date = datetime(year, month_num, 1)
            labels.append(month_date.strftime("%b"))
    else:
        labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

    for label in labels:
        data[label] = 0

    for r in rows:
        if not r["startDate"]:
            continue

        date = datetime.fromisoformat(r["startDate"])
        amount = float(r["amount"] or 0)

        if period == "week":
            key = date.strftime("%a")
        elif period == "month":
            week_num = (date.day - 1) // 7 + 1
            key = f"W{week_num}"
        else:
            key = date.strftime("%b")

        if key in data:
            data[key] += amount

    return jsonify(data)


social_accounts = [
    {
        "id": "ig_1",
        "userEmail": "demo@influencehub.com",
        "platform": "Instagram",
        "username": "nehax.diaries",
        "displayName": "Neha Verma",
        "niche": "Lifestyle & Creator Tips",
        "followers": 198420,
        "following": 512,
        "posts": 324,
        "engagementRate": 5.2,
        "avgViews": 45200,
        "verified": False,
        "avatar": "https://api.dicebear.com/7.x/adventurer/svg?seed=neha",
        "lastUpdated": None
    },
    {
        "id": "yt_1",
        "userEmail": "demo@influencehub.com",
        "platform": "YouTube",
        "username": "Neha Verma",
        "displayName": "Neha Verma",
        "niche": "Content Creation & Vlogs",
        "followers": 74200,
        "following": 0,
        "posts": 86,
        "engagementRate": 6.8,
        "avgViews": 38200,
        "verified": False,
        "avatar": "https://api.dicebear.com/7.x/adventurer/svg?seed=neha",
        "lastUpdated": None
    },
    {
        "id": "tt_1",
        "userEmail": "demo@influencehub.com",
        "platform": "TikTok",
        "username": "nehax.shortz",
        "displayName": "Neha Verma",
        "niche": "Short-form Content",
        "followers": 312560,
        "following": 298,
        "posts": 540,
        "engagementRate": 7.9,
        "avgViews": 81200,
        "verified": False,
        "avatar": "https://api.dicebear.com/7.x/adventurer/svg?seed=neha",
        "lastUpdated": None
    },
    {
        "id": "x_1",
        "userEmail": "demo@influencehub.com",
        "platform": "X",
        "username": "nehaupdates",
        "displayName": "Neha Verma",
        "niche": "Creator Thoughts",
        "followers": 12450,
        "following": 430,
        "posts": 890,
        "engagementRate": 3.1,
        "avgViews": 5200,
        "verified": False,
        "avatar": "https://api.dicebear.com/7.x/adventurer/svg?seed=neha",
        "lastUpdated": None
    }
]


def maybe_update_metrics(account):
    now = datetime.utcnow()

    if account["lastUpdated"]:
        last = datetime.fromisoformat(account["lastUpdated"])
        if now - last < timedelta(seconds=5):
            return account

    if account["platform"] == "Instagram":
        follower_change = random.randint(10, 120)
        view_change = random.randint(500, 2000)
    elif account["platform"] == "YouTube":
        follower_change = random.randint(5, 50)
        view_change = random.randint(200, 1500)
    elif account["platform"] == "TikTok":
        follower_change = random.randint(50, 300)
        view_change = random.randint(2000, 8000)
    else:
        follower_change = random.randint(-5, 30)
        view_change = random.randint(100, 800)

    account["followers"] = max(0, account["followers"] + follower_change)
    account["avgViews"] = max(0, account["avgViews"] + view_change)
    account["engagementRate"] = round(
        max(1, min(10, account["engagementRate"] + random.uniform(-0.2, 0.3))), 1
    )
    account["growth"] = follower_change
    account["lastUpdated"] = now.isoformat()

    return account


def get_platform_defaults(platform):
    platform = (platform or "").lower()

    mapping = {
        "instagram": {
            "username": "insta_user",
            "displayName": "Instagram Account",
            "followers": 45200,
            "posts": 342,
            "engagementRate": 4.8,
            "avgViews": 18200,
            "growth": 2100
        },
        "youtube": {
            "username": "youtube_channel",
            "displayName": "YouTube Channel",
            "followers": 128000,
            "posts": 156,
            "engagementRate": 6.2,
            "avgViews": 38200,
            "growth": 8400
        },
        "tiktok": {
            "username": "tiktok_creator",
            "displayName": "TikTok Creator",
            "followers": 89500,
            "posts": 540,
            "engagementRate": 7.1,
            "avgViews": 61200,
            "growth": 5200
        },
        "twitter": {
            "username": "twitter_user",
            "displayName": "Twitter Account",
            "followers": 21400,
            "posts": 890,
            "engagementRate": 3.1,
            "avgViews": 5200,
            "growth": 1300
        },
        "facebook": {
            "username": "facebook_page",
            "displayName": "Facebook Page",
            "followers": 34800,
            "posts": 278,
            "engagementRate": 2.9,
            "avgViews": 9100,
            "growth": 800
        }
    }

    return mapping.get(platform, {
        "username": "social_user",
        "displayName": f"{platform.title()} Account",
        "followers": 10000,
        "posts": 100,
        "engagementRate": 3.5,
        "avgViews": 5000,
        "growth": 500
    })


def fetch_youtube_data(api_key, identifier):
    url = "https://www.googleapis.com/youtube/v3/channels"

    params = {
        "part": "snippet,statistics",
        "key": api_key
    }

    if identifier.startswith("@"):
        params["forHandle"] = identifier
    else:
        params["id"] = identifier

    response = requests.get(url, params=params, timeout=15)
    data = response.json()

    if response.status_code != 200:
        return None, data.get("error", {}).get("message", "YouTube API error")

    items = data.get("items", [])
    if not items:
        return None, "No YouTube channel found"

    channel = items[0]
    snippet = channel.get("snippet", {})
    stats = channel.get("statistics", {})

    followers = int(stats.get("subscriberCount", 0))
    posts = int(stats.get("videoCount", 0))
    views = int(stats.get("viewCount", 0))

    avg_views = views // max(posts, 1)
    engagement = round((avg_views / max(followers, 1)) * 100, 2)

    return {
        "username": snippet.get("customUrl", snippet.get("title", "youtube_channel")),
        "displayName": snippet.get("title", "YouTube Channel"),
        "followers": followers,
        "posts": posts,
        "engagementRate": engagement,
        "avgViews": avg_views,
        "growth": 0
    }, None


def build_live_social_accounts(email):
    conn = get_db_connection()
    try:
        rows = conn.execute(
            "SELECT * FROM social_accounts WHERE userEmail = ?",
            (email,)
        ).fetchall()

        accounts = [dict(r) for r in rows]
        response_accounts = []

        for acc in accounts:
            item = acc.copy()

            if (
                item.get("platform", "").lower() == "youtube"
                and item.get("apiKey")
                and item.get("identifier")
            ):
                fresh_data, error = fetch_youtube_data(
                    item["apiKey"],
                    item["identifier"]
                )

                if not error and fresh_data:
                    item["username"] = fresh_data["username"]
                    item["displayName"] = fresh_data["displayName"]
                    item["followers"] = fresh_data["followers"]
                    item["posts"] = fresh_data["posts"]
                    item["engagementRate"] = fresh_data["engagementRate"]
                    item["avgViews"] = fresh_data["avgViews"]
                    item["growth"] = fresh_data.get("growth", item.get("growth", 0))

            response_accounts.append(item)

        return response_accounts
    finally:
        conn.close()


@app.route("/api/social/connect", methods=["POST"])
def connect_social_account():
    data = request.json

    user_email = data.get("userEmail")
    platform = data.get("platform")
    api_key = data.get("apiKey")
    identifier = data.get("identifier")

    if not user_email or not platform or not api_key:
        return jsonify({
            "status": "error",
            "message": "userEmail, platform and apiKey are required"
        }), 400

    if platform.lower() == "youtube" and not identifier:
        return jsonify({
            "status": "error",
            "message": "YouTube identifier is required"
        }), 400

    conn = get_db_connection()

    try:
        if platform.lower() == "youtube":
            account_data, error = fetch_youtube_data(api_key, identifier)
            if error:
                conn.close()
                return jsonify({"status": "error", "message": error}), 400
        else:
            account_data = get_platform_defaults(platform)

        account_id = f"{platform.lower()}_{int(datetime.utcnow().timestamp() * 1000)}"

        conn.execute(
            "DELETE FROM social_accounts WHERE userEmail = ? AND lower(platform) = lower(?)",
            (user_email, platform)
        )

        conn.execute("""
            INSERT INTO social_accounts
            (id, userEmail, platform, apiKey, identifier, username, displayName, followers, posts,
             engagementRate, avgViews, growth, verified, lastUpdated)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            account_id,
            user_email,
            platform,
            api_key,
            identifier,
            account_data["username"],
            account_data["displayName"],
            account_data["followers"],
            account_data["posts"],
            account_data["engagementRate"],
            account_data["avgViews"],
            account_data.get("growth", 0),
            0,
            datetime.utcnow().isoformat()
        ))

        conn.commit()

        row = conn.execute(
            "SELECT * FROM social_accounts WHERE id = ?",
            (account_id,)
        ).fetchone()

        return jsonify({
            "status": "success",
            "account": dict(row)
        }), 201

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        conn.close()


@app.route("/api/social/user", methods=["GET"])
def get_user_social_accounts():
    email = request.args.get("email")

    if not email:
        return jsonify({"status": "error", "message": "email is required"}), 400

    try:
        accounts = build_live_social_accounts(email)
        return jsonify({
            "status": "success",
            "accounts": accounts
        }), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


@app.route("/api/social", methods=["GET"])
def get_social():
    email = request.args.get("email")

    accounts = [a for a in social_accounts if a["userEmail"] == email]
    updated = [maybe_update_metrics(a) for a in accounts]

    return jsonify({
        "status": "success",
        "accounts": updated
    })


@app.route("/api/content", methods=["POST"])
def add_content():
    data = request.json

    conn = get_db_connection()
    conn.execute("""
        INSERT INTO content (title, platform, status, date, email)
        VALUES (?, ?, ?, ?, ?)
    """, (
        data["title"], data["platform"], data["status"], data["date"], data["email"]
    ))
    conn.commit()
    conn.close()

    return jsonify({"status": "success"})


@app.route("/insert-dummy")
def insert_dummy():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    user_email = "demo@influencehub.com"

    dummy_data = [
        ("Freelancing", "Business", 3000, "2025-09-10"),
        ("YouTube", "Content", 2600, "2025-10-12"),
        ("Affiliate", "Marketing", 3800, "2025-11-08"),
        ("Consulting", "Business", 7200, "2025-12-15"),
        ("Course Sales", "Education", 5000, "2026-01-05"),
        ("App Revenue", "Tech", 2500, "2026-02-01"),
        ("Investments", "Finance", 4000, "2026-02-05"),
    ]

    for i, (name, category, amount, date) in enumerate(dummy_data):
        cursor.execute("""
            INSERT INTO revenue (
                id, userEmail, sourceName, category, platform, amount,
                status, startDate, endDate, notes, updatedAt
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            f"dummy_{i}",
            user_email,
            name,
            category,
            "Online",
            amount,
            "Active",
            date,
            None,
            "Dummy data",
            datetime.now().isoformat()
        ))

    conn.commit()
    conn.close()

    return "Dummy inserted"
    

@app.route("/delete-dummy")
def delete_dummy():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # Delete old dummy revenue
    cursor.execute("DELETE FROM revenue WHERE notes = 'Dummy data'")
    
    # Delete new 6-month dummy revenue
    cursor.execute("DELETE FROM revenue WHERE id LIKE 'rev_dummy_%'")
    
    # Delete new 6-month dummy packages
    cursor.execute("DELETE FROM packages WHERE id LIKE 'pkg_dummy_%'")

    conn.commit()
    conn.close()

    return "Dummy data deleted successfully!"



if __name__ == "__main__":
    app.run(port=5000, debug=True)