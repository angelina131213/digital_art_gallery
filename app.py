from flask import Flask, render_template, request

app = Flask(__name__)

@app.route('/')
def home():
    return render_template("home.html")

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        # Get form data
        name = request.form['name']
        email = request.form['email']
        password = request.form['password']
        phone = request.form['phone']
        user_type = request.form['user_type']

        # For now, just print to terminal
        print("Name:", name)
        print("Email:", email)
        print("User Type:", user_type)

        return "Registration Successful (check terminal)"

    return render_template("register.html")

if __name__ == "__main__":
    app.run(debug=True)
