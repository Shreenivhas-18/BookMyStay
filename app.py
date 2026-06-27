from flask import Flask, render_template, request, redirect, url_for, session, flash
from functools import wraps
import json

app = Flask(__name__)
app.secret_key = 'your-secret-key-change-in-production'

# Simple user database for demo
users_db = {}


# Login required decorator
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # For demo purposes, we'll skip actual session checking
        return f(*args, **kwargs)

    return decorated_function


# Main Routes

@app.route("/")
def home():
    return render_template("home.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "").strip()

        if username and password:
            session['user'] = username
            flash(f"Welcome, {username}!", "success")
            return redirect(url_for('dashboard'))
        else:
            flash("Please enter valid credentials.", "error")

    return render_template("login.html")


@app.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip()
        password = request.form.get("password", "").strip()

        if name and username and email and password:
            users_db[username] = {
                'name': name,
                'email': email,
                'password': password
            }
            flash("Signup successful! Please log in.", "success")
            return redirect(url_for('login'))
        else:
            flash("Please fill all required fields.", "error")

    return render_template("signup.html")


@app.route("/dashboard")
@login_required
def dashboard():
    user = session.get('user', 'Guest')
    return render_template("dashboard.html", user=user)


@app.route("/logout")
def logout():
    session.pop('user', None)
    flash("You have been logged out.", "info")
    return redirect(url_for('home'))


# Feature Pages

@app.route("/hotel_booking")
@login_required
def hotel_booking():
    return render_template("hotel_booking.html")


@app.route("/taxi_booking")
@login_required
def taxi_booking():
    return render_template("taxi_booking.html")


@app.route("/tourist_guide")
@login_required
def tourist_guide():
    return render_template("tourist_guide.html")


@app.route("/nearby_places")
@login_required
def nearby_places():
    return render_template("nearby_places.html")


@app.route("/top_hotels")
@login_required
def top_hotels():
    return render_template("top_hotels.html")


#  Hotel Booking Payment Flow

@app.route("/checkout")
@login_required
def checkout():
    hotel = request.args.get("hotel", "")

    if not hotel:
        flash("No hotel selected. Please select a hotel first.", "error")
        return redirect(url_for('hotel_booking'))

    # Hotel prices mapping
    prices = {
        "Royal Orchid": 4500,
        "Marriott Resort": 8500,
        "Hotel Comfort Inn": 2500,
        "City Lights Hotel": 4000,
        "Green Palace": 3200,
        "Peak View Retreat": 5000,
        "Grand Palace Hotel": 9500,
        "Seaside Bay Resort": 5500
    }

    amount = prices.get(hotel, 5000)
    return render_template("checkout.html", hotel=hotel, amount=amount)


@app.route("/payment_success", methods=["POST"])
@login_required
def payment_success():
    hotel = request.form.get("hotel", "")
    amount = request.form.get("amount", "")
    full_name = request.form.get("fullName", "")
    email = request.form.get("email", "")
    payment_method = request.form.get("paymentMethod", "Card")
    transaction_id = request.form.get("transactionId", "")

    if not all([hotel, amount, full_name]):
        flash("Missing required information. Please try again.", "error")
        return redirect(url_for('hotel_booking'))

    booking_reference = f"HE{hash(hotel + full_name) % 100000:05d}"

    return render_template("payment_success.html",
                           hotel=hotel,
                           amount=amount,
                           full_name=full_name,
                           email=email,
                           booking_reference=booking_reference,
                           service_type="Hotel Booking",
                           payment_method=payment_method,
                           transaction_id=transaction_id)


# Taxi Booking Payment Flow

@app.route("/taxi_checkout", methods=["POST"])
@login_required
def taxi_checkout():
    # Get form data
    customer_name = request.form.get("customerName", "")
    customer_mobile = request.form.get("customerMobile", "")
    customer_email = request.form.get("customerEmail", "")
    car_type = request.form.get("carType", "")
    pickup_coords = request.form.get("pickupCoords", "")
    drop_coords = request.form.get("dropCoords", "")
    total_distance = request.form.get("totalDistance", "")
    estimated_fare = request.form.get("estimatedFare", "")
    pickup_address = request.form.get("pickupAddress", "")
    drop_address = request.form.get("dropAddress", "")

    # Basic validation
    if not all([customer_name, customer_mobile, customer_email, car_type, estimated_fare]):
        flash("Please fill all required fields.", "error")
        return redirect(url_for('taxi_booking'))

    # Prepare booking data
    taxi_booking = {
        'service': 'taxi',
        'customer_name': customer_name,
        'customer_mobile': customer_mobile,
        'customer_email': customer_email,
        'car_type': car_type,
        'distance': total_distance,
        'amount': estimated_fare,
        'pickup_coords': pickup_coords,
        'drop_coords': drop_coords,
        'pickup_address': pickup_address,
        'drop_address': drop_address
    }

    return render_template("taxi_checkout.html", booking=taxi_booking)


@app.route("/taxi_payment_success", methods=["POST"])
@login_required
def taxi_payment_success():
    service = request.form.get("service", "")
    customer_name = request.form.get("customerName", "")
    amount = request.form.get("amount", "")
    car_type = request.form.get("carType", "")
    distance = request.form.get("distance", "")
    payment_method = request.form.get("paymentMethod", "Card")
    transaction_id = request.form.get("transactionId", "")

    booking_reference = f"TX{hash(customer_name + car_type) % 100000:05d}"

    return render_template("payment_success.html",
                           service="Taxi Booking",
                           full_name=customer_name,
                           amount=amount,
                           booking_reference=booking_reference,
                           extra_info=f"{car_type.title()} • {distance} km",
                           service_type="Taxi Booking",
                           payment_method=payment_method,
                           transaction_id=transaction_id)


#  Error Handlers

@app.errorhandler(404)
def not_found_error(error):
    return render_template('404.html'), 404


@app.errorhandler(500)
def internal_error(error):
    return render_template('500.html'), 500


#  API Routes

@app.route("/api/hotels")
def api_hotels():
    hotels = [
        {"name": "Royal Orchid", "price": 4500, "stars": 4, "location": "city"},
        {"name": "Marriott Resort", "price": 8500, "stars": 5, "location": "beach"},
        {"name": "Hotel Comfort Inn", "price": 2500, "stars": 3, "location": "city"},
        {"name": "City Lights Hotel", "price": 4000, "stars": 4, "location": "city"},
        {"name": "Green Palace", "price": 3200, "stars": 3, "location": "nature"},
        {"name": "Peak View Retreat", "price": 5000, "stars": 4, "location": "mountain"},
        {"name": "Grand Palace Hotel", "price": 9500, "stars": 5, "location": "city"},
        {"name": "Seaside Bay Resort", "price": 5500, "stars": 4, "location": "beach"}
    ]
    return {"hotels": hotels}


if __name__ == "__main__":
    app.run(debug=True, host='127.0.0.1', port=5000)
